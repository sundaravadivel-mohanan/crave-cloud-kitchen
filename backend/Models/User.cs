using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace FoodDeliveryBackend.Models;

public class User
{
    [Key]
    public int Id { get; set; }

    [Required]
    public string Username { get; set; } = null!;

    // Defense-in-depth: never serialize the hash even if a User entity
    // accidentally reaches a response.
    [JsonIgnore]
    public string PasswordHash { get; set; } = null!;

    public bool IsAdmin { get; set; } = false;

    public void SetPassword(string password)
    {
        PasswordHash = BCrypt.Net.BCrypt.HashPassword(password);
    }

    public bool VerifyPassword(string password)
    {
        return BCrypt.Net.BCrypt.Verify(password, PasswordHash);
    }
}
