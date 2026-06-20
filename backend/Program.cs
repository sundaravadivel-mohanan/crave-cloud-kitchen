using System.Text;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using FoodDeliveryBackend.Data;

var builder = WebApplication.CreateBuilder(args);
var configuration = builder.Configuration;
var services = builder.Services;

// ---- Controllers + JSON options ----
// IgnoreCycles is a safety net (responses use DTOs, so cycles shouldn't occur),
// and string enums keep OrderStatus readable on the wire ("Preparing", not 1).
services.AddControllers().AddJsonOptions(options =>
{
    options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
    options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
});

services.AddEndpointsApiExplorer();
services.AddSwaggerGen();

// ---- Database ----
var conn = configuration.GetConnectionString("DefaultConnection")
    ?? "Host=db;Database=fooddelivery;Username=postgres;Password=postgres";
services.AddDbContext<AppDbContext>(options => options.UseNpgsql(conn));

// ---- Data Protection ----
// Persist keys to a mounted volume so JWT/cookie protection survives container
// restarts (otherwise .NET logs "no XML encryptor / keys not persisted").
var keysPath = configuration["DataProtection:KeysPath"] ?? "/app/keys";
Directory.CreateDirectory(keysPath);
services.AddDataProtection()
    .PersistKeysToFileSystem(new DirectoryInfo(keysPath))
    .SetApplicationName("FoodDelivery");

// ---- JWT auth ----
var jwtKey = configuration["Jwt:Key"]
    ?? throw new InvalidOperationException(
        "Jwt:Key (env Jwt__Key) is required and must be at least 32 chars (256-bit) for HS256.");
if (Encoding.UTF8.GetByteCount(jwtKey) < 32)
    throw new InvalidOperationException("Jwt:Key must be at least 32 bytes for HmacSha256.");

var jwtIssuer = configuration["Jwt:Issuer"] ?? "fooddelivery.local";
var key = Encoding.UTF8.GetBytes(jwtKey);

services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
}).AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false;
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = false,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtIssuer,
        IssuerSigningKey = new SymmetricSecurityKey(key),
        ClockSkew = TimeSpan.FromMinutes(1)
    };
});
services.AddAuthorization();

// ---- CORS (explicit, config-driven) ----
// Only the configured frontend origins may call the API. Defaults cover the
// Vite dev server and the Dockerized nginx frontend.
var corsOrigins = (configuration["Cors:Origins"]
        ?? "http://localhost:3000,http://localhost:5173")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

const string CorsPolicy = "frontend";
services.AddCors(options => options.AddPolicy(CorsPolicy, policy =>
    policy.WithOrigins(corsOrigins)
          .AllowAnyHeader()
          .AllowAnyMethod()));

var app = builder.Build();

// ---- Ensure schema + seed (resilient to the DB still starting up) ----
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();

    const int maxAttempts = 12;
    for (var attempt = 1; attempt <= maxAttempts; attempt++)
    {
        try
        {
            // EnsureCreated builds the schema from the model on first run; it is
            // a no-op once the tables exist. Seeding below is idempotent.
            db.Database.EnsureCreated();
            AppDbContextSeed.Seed(db);
            logger.LogInformation("Database ready and seeded.");
            break;
        }
        catch (Exception ex)
        {
            if (attempt == maxAttempts)
            {
                logger.LogError(ex, "Database initialization failed after {Attempts} attempts.", maxAttempts);
                throw;
            }
            logger.LogWarning("Database not ready (attempt {Attempt}/{Max}); retrying in 2s...", attempt, maxAttempts);
            Thread.Sleep(2000);
        }
    }
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseRouting();
app.UseCors(CorsPolicy);
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapGet("/health", () => Results.Ok(new { status = "ok" }));

app.Run();
