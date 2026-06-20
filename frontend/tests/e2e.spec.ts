import { test, expect } from '@playwright/test';

test("home shows Today's Kitchen specials and per-unit pricing", async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('.menu-grid');

  // Cloud-kitchen: Lunch & Dinner of the day are featured up top.
  await expect(page.getByRole('heading', { name: "Today's Kitchen" })).toBeVisible();
  await expect(page.getByText('Lunch of the day').first()).toBeVisible();
  await expect(page.getByText('Dinner of the day').first()).toBeVisible();

  // Items sold by unit (e.g. idli/dosa batter) render a "/ <unit>" price.
  await expect(page.getByText(/\/\s*kg/).first()).toBeVisible();
});

test('register -> add item -> checkout -> order appears', async ({ page }) => {
  const username = 'ui_e2e_' + Date.now();
  const password = 'pass123';

  // Registering signs the user in and redirects to the home menu.
  await page.goto('/register');
  await page.fill('#username', username);
  await page.fill('#password', password);
  await page.click('button:has-text("Create account")');

  await page.waitForSelector('.menu-grid');

  // Add the first dish — the add control is an icon button labelled "Add … to cart".
  const addButtons = page.locator('button[aria-label$="to cart"]');
  await expect(addButtons.first()).toBeVisible();
  await addButtons.first().click();

  // Adding a dish auto-opens the slide-in cart; check out from there.
  await page.getByRole('button', { name: /Checkout/ }).click();

  // Checkout redirects to My Orders, where the new order is listed.
  await page.waitForURL('**/orders');
  await expect(page.getByText(/Order #\d+/).first()).toBeVisible();
});
