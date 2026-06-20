namespace FoodDeliveryBackend.Dtos;

// ---- Responses (shaped to avoid EF navigation cycles and sensitive fields) ----

public record MenuItemDto(
    int Id,
    string Name,
    string? Description,
    decimal Price,
    string? ImageUrl,
    string? Category,
    string? Unit,
    string MealSlot);

public record OrderItemDto(
    int Id,
    int MenuItemId,
    string MenuItemName,
    int Quantity,
    decimal UnitPrice);

public record OrderDto(
    int Id,
    int UserId,
    DateTime CreatedAt,
    string Status,
    decimal Total,
    List<OrderItemDto> Items);

public record UserDto(
    int Id,
    string Username,
    bool IsAdmin);

public record AuthResponse(
    int Id,
    string Username,
    bool IsAdmin,
    string Token);

// ---- Requests ----

public record RegisterRequest(string Username, string Password);
public record LoginRequest(string Username, string Password);

public record MenuItemRequest(
    string Name,
    string? Description,
    decimal Price,
    string? ImageUrl,
    string? Category,
    string? Unit,
    string? MealSlot);

public record CreateOrderRequest(List<OrderItemRequest> Items);
public record OrderItemRequest(int MenuItemId, int Quantity);
public record UpdateStatusRequest(string Status);

// ---- Error envelope ----

public record ApiError(string Message);
