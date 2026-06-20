using System.ComponentModel.DataAnnotations;

namespace FoodDeliveryBackend.Models;

/// <summary>
/// Which "of the day" slot a kitchen item is featured in. Most items sit in
/// <see cref="None"/>; the admin promotes one (or a few) into Lunch / Dinner to
/// drive the "Today's Kitchen" specials on the home page.
/// </summary>
public enum MealSlot
{
    None = 0,
    Lunch = 1,
    Dinner = 2,
}

public class MenuItem
{
    [Key]
    public int Id { get; set; }

    [Required]
    public string Name { get; set; } = null!;

    public string? Description { get; set; }

    public decimal Price { get; set; }

    /// <summary>Food photo URL (hero imagery per the Crave theme).</summary>
    public string? ImageUrl { get; set; }

    /// <summary>Menu grouping used for cuisine chips / category tabs.</summary>
    public string? Category { get; set; }

    /// <summary>
    /// Optional selling unit shown next to the price, e.g. "kg" for idli/dosa
    /// batter or "glass" for rose milk. Null → priced per item.
    /// </summary>
    public string? Unit { get; set; }

    /// <summary>
    /// Whether this item is the cloud kitchen's Lunch or Dinner of the day.
    /// </summary>
    public MealSlot MealSlot { get; set; } = MealSlot.None;
}
