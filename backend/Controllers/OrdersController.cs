using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using FoodDeliveryBackend.Data;
using FoodDeliveryBackend.Dtos;
using FoodDeliveryBackend.Models;

namespace FoodDeliveryBackend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly AppDbContext _db;
    public OrdersController(AppDbContext db) => _db = db;

    private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private static OrderDto ToDto(Order o) => new(
        o.Id,
        o.UserId,
        o.CreatedAt,
        o.Status.ToString(),
        o.Total,
        o.Items.Select(i => new OrderItemDto(
            i.Id,
            i.MenuItemId,
            i.MenuItem?.Name ?? "(removed item)",
            i.Quantity,
            i.UnitPrice)).ToList());

    [HttpPost]
    public async Task<ActionResult<OrderDto>> Create([FromBody] CreateOrderRequest req)
    {
        if (req.Items is null || req.Items.Count == 0)
            return BadRequest(new ApiError("An order must contain at least one item."));

        var order = new Order { UserId = CurrentUserId };
        decimal total = 0;
        foreach (var line in req.Items)
        {
            if (line.Quantity <= 0)
                return BadRequest(new ApiError($"Quantity for item {line.MenuItemId} must be positive."));

            var menu = await _db.MenuItems.FindAsync(line.MenuItemId);
            if (menu is null)
                return BadRequest(new ApiError($"Menu item {line.MenuItemId} not found."));

            order.Items.Add(new OrderItem
            {
                MenuItemId = menu.Id,
                MenuItem = menu,
                Quantity = line.Quantity,
                UnitPrice = menu.Price
            });
            total += menu.Price * line.Quantity;
        }
        order.Total = total;

        _db.Orders.Add(order);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = order.Id }, ToDto(order));
    }

    [HttpGet("my")]
    public async Task<ActionResult<IEnumerable<OrderDto>>> GetMyOrders()
    {
        var userId = CurrentUserId;
        var orders = await _db.Orders
            .Include(o => o.Items).ThenInclude(i => i.MenuItem)
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();
        return Ok(orders.Select(ToDto));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrderDto>> GetById(int id)
    {
        var order = await _db.Orders
            .Include(o => o.Items).ThenInclude(i => i.MenuItem)
            .FirstOrDefaultAsync(o => o.Id == id);
        if (order is null) return NotFound(new ApiError($"Order {id} not found."));

        if (order.UserId != CurrentUserId && !User.IsInRole("Admin"))
            return Forbid();

        return Ok(ToDto(order));
    }

    [Authorize(Roles = "Admin")]
    [HttpGet]
    public async Task<ActionResult<IEnumerable<OrderDto>>> GetAll()
    {
        var orders = await _db.Orders
            .Include(o => o.Items).ThenInclude(i => i.MenuItem)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();
        return Ok(orders.Select(ToDto));
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}/status")]
    public async Task<ActionResult<OrderDto>> UpdateStatus(int id, [FromBody] UpdateStatusRequest req)
    {
        if (!Enum.TryParse<OrderStatus>(req.Status, ignoreCase: true, out var status))
            return BadRequest(new ApiError(
                $"Invalid status '{req.Status}'. Allowed: {string.Join(", ", Enum.GetNames<OrderStatus>())}."));

        var order = await _db.Orders
            .Include(o => o.Items).ThenInclude(i => i.MenuItem)
            .FirstOrDefaultAsync(o => o.Id == id);
        if (order is null) return NotFound(new ApiError($"Order {id} not found."));

        order.Status = status;
        await _db.SaveChangesAsync();
        return Ok(ToDto(order));
    }
}
