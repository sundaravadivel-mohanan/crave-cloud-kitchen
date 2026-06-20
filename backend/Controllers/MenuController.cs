using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FoodDeliveryBackend.Data;
using FoodDeliveryBackend.Dtos;
using FoodDeliveryBackend.Models;

namespace FoodDeliveryBackend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MenuController : ControllerBase
{
    private readonly AppDbContext _db;
    public MenuController(AppDbContext db) => _db = db;

    private static MenuItemDto ToDto(MenuItem m) =>
        new(m.Id, m.Name, m.Description, m.Price, m.ImageUrl, m.Category, m.Unit, m.MealSlot.ToString());

    private static MealSlot ParseSlot(string? value) =>
        Enum.TryParse<MealSlot>(value, ignoreCase: true, out var slot) ? slot : MealSlot.None;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<MenuItemDto>>> GetAll()
    {
        // Lunch/Dinner specials first, then alphabetical within each category.
        var items = await _db.MenuItems
            .OrderBy(m => m.Category).ThenBy(m => m.Name)
            .ToListAsync();
        return Ok(items.Select(ToDto));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<MenuItemDto>> Get(int id)
    {
        var item = await _db.MenuItems.FindAsync(id);
        if (item is null) return NotFound(new ApiError($"Menu item {id} not found."));
        return Ok(ToDto(item));
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<MenuItemDto>> Create([FromBody] MenuItemRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Name))
            return BadRequest(new ApiError("Name is required."));
        if (req.Price < 0)
            return BadRequest(new ApiError("Price must be non-negative."));

        var item = new MenuItem
        {
            Name = req.Name.Trim(),
            Description = req.Description,
            Price = req.Price,
            ImageUrl = req.ImageUrl,
            Category = req.Category,
            Unit = req.Unit,
            MealSlot = ParseSlot(req.MealSlot)
        };
        _db.MenuItems.Add(item);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = item.Id }, ToDto(item));
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<MenuItemDto>> Update(int id, [FromBody] MenuItemRequest req)
    {
        var item = await _db.MenuItems.FindAsync(id);
        if (item is null) return NotFound(new ApiError($"Menu item {id} not found."));
        if (req.Price < 0) return BadRequest(new ApiError("Price must be non-negative."));

        item.Name = req.Name.Trim();
        item.Description = req.Description;
        item.Price = req.Price;
        item.ImageUrl = req.ImageUrl;
        item.Category = req.Category;
        item.Unit = req.Unit;
        item.MealSlot = ParseSlot(req.MealSlot);
        await _db.SaveChangesAsync();
        return Ok(ToDto(item));
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var item = await _db.MenuItems.FindAsync(id);
        if (item is null) return NotFound(new ApiError($"Menu item {id} not found."));
        _db.MenuItems.Remove(item);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
