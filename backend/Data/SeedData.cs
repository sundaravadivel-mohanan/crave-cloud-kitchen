using FoodDeliveryBackend.Models;

namespace FoodDeliveryBackend.Data;

public static class AppDbContextSeed
{
    /// <summary>
    /// Idempotent seeding: safe to call on every startup. Each block guards on
    /// existing rows so it never throws on a populated database. The caller is
    /// responsible for ensuring the schema exists first (see Program.cs).
    /// </summary>
    public static void Seed(AppDbContext db)
    {
        if (!db.Users.Any())
        {
            var admin = new User { Username = "admin", IsAdmin = true };
            admin.SetPassword("admin123");
            db.Users.Add(admin);
            db.SaveChanges();
        }

        if (!db.MenuItems.Any())
        {
            var items = new List<MenuItem>
            {
                // ---- Today's Kitchen: Lunch & Dinner of the day ----
                new MenuItem
                {
                    Name = "South Indian Lunch Thali",
                    Description = "Today's lunch: steamed rice, sambar, rasam, two poriyal, kootu, curd, pickle and payasam on a banana leaf.",
                    Price = 9.99m,
                    Category = "Meals",
                    MealSlot = MealSlot.Lunch,
                    ImageUrl = "https://images.unsplash.com/photo-1567337710282-00832b415979?auto=format&fit=crop&w=600&q=80"
                },
                new MenuItem
                {
                    Name = "Ghee Pongal Dinner Plate",
                    Description = "Tonight's dinner: creamy ven pongal tempered with cashew, pepper and cumin, served with sambar, coconut chutney and medu vada.",
                    Price = 8.49m,
                    Category = "Meals",
                    MealSlot = MealSlot.Dinner,
                    ImageUrl = "https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=600&q=80"
                },

                // ---- Tiffin & dosa ----
                new MenuItem
                {
                    Name = "Masala Dosa",
                    Description = "Crispy golden rice crepe filled with spiced potato mash, served with sambar and coconut chutney.",
                    Price = 6.99m,
                    Category = "Dosa & Tiffin",
                    ImageUrl = "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80"
                },
                new MenuItem
                {
                    Name = "Idli Sambar",
                    Description = "Pillowy steamed rice cakes with flavorful lentil soup and fresh coconut chutney.",
                    Price = 5.49m,
                    Category = "Dosa & Tiffin",
                    ImageUrl = "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80"
                },

                // ---- Special items ----
                new MenuItem
                {
                    Name = "Medu Vada",
                    Description = "Deep-fried savory donut-shaped lentil fritters, crisp outside and soft within. Plate of two.",
                    Price = 3.99m,
                    Category = "Specials",
                    Unit = "plate",
                    ImageUrl = "https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=600&q=80"
                },
                new MenuItem
                {
                    Name = "Rose Milk",
                    Description = "Chilled milk swirled with fragrant rose syrup and a hint of cardamom.",
                    Price = 2.99m,
                    Category = "Specials",
                    Unit = "glass",
                    ImageUrl = "https://images.unsplash.com/photo-1626078299034-94e9c0d6e8d8?auto=format&fit=crop&w=600&q=80"
                },
                new MenuItem
                {
                    Name = "Nannari Sharbath",
                    Description = "Traditional cooling sarsaparilla cooler with a squeeze of lime — the perfect summer refresher.",
                    Price = 2.49m,
                    Category = "Specials",
                    Unit = "glass",
                    ImageUrl = "https://images.unsplash.com/photo-1497534446932-c925b458314a?auto=format&fit=crop&w=600&q=80"
                },

                // ---- Fresh batter (cloud-kitchen take-home) ----
                new MenuItem
                {
                    Name = "Idli / Dosa Batter",
                    Description = "Stone-ground overnight-fermented batter, ready to pour. Makes soft idlis and crispy dosas at home.",
                    Price = 4.99m,
                    Category = "Fresh Batter",
                    Unit = "kg",
                    ImageUrl = "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80"
                },
                new MenuItem
                {
                    Name = "Multigrain Dosa Batter",
                    Description = "Wholesome blend of millets, brown rice and lentils — fermented fresh for nutty, healthy dosas.",
                    Price = 5.99m,
                    Category = "Fresh Batter",
                    Unit = "kg",
                    ImageUrl = "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80"
                },

                // ---- Biryani & beverages ----
                new MenuItem
                {
                    Name = "Hyderabadi Chicken Biryani",
                    Description = "Fragrant basmati rice slow-cooked with spiced chicken, saffron and fresh herbs.",
                    Price = 12.99m,
                    Category = "Biryani",
                    ImageUrl = "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80"
                },
                new MenuItem
                {
                    Name = "Filter Coffee",
                    Description = "Traditional South Indian chicory-infused milk coffee, frothed and served piping hot.",
                    Price = 2.49m,
                    Category = "Beverages",
                    Unit = "cup",
                    ImageUrl = "https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=600&q=80"
                },
            };
            db.MenuItems.AddRange(items);
            db.SaveChanges();
        }
    }
}
