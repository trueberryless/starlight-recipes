import { expect, test } from "./test";

test("should create the recipe list pages", async ({ recipesPage }) => {
  let response = await recipesPage.goto();

  expect(response?.ok()).toBe(true);

  response = await recipesPage.goto(1);

  expect(response?.ok()).toBe(false);

  response = await recipesPage.goto(2);

  expect(response?.ok()).toBe(true);

  response = await recipesPage.goto(3);

  expect(response?.ok()).toBe(true);

  response = await recipesPage.goto(4);

  expect(response?.ok()).toBe(false);
});

test("should display pagination links", async ({ recipesPage }) => {
  await recipesPage.goto();

  await expect(recipesPage.prevLink).not.toBeVisible();
  await expect(recipesPage.nextLink).toBeVisible();

  await recipesPage.goto(2);

  await expect(recipesPage.prevLink).toBeVisible();
  await expect(recipesPage.nextLink).toBeVisible();

  await recipesPage.goto(3);

  await expect(recipesPage.prevLink).toBeVisible();
  await expect(recipesPage.nextLink).not.toBeVisible();
});

test("should add an all recipes link to the sidebar", async ({
  recipesPage,
}) => {
  await recipesPage.goto();

  const link = recipesPage.sidebar.getByRole("link", { name: "All recipes" });

  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("href", "/recipes/");
});

test("should keep step timers on time", async ({ page }) => {
  await page.clock.install();
  await page.goto("/recipes/shoyu-ramen");

  const timer = page.locator("step-timer").first();

  await timer.getByRole("button").click();
  // Jumps the clock while firing due timers only once, like a throttled tab.
  await page.clock.fastForward("30:00");

  await expect(timer.locator(".time-display")).toHaveText(
    /^11:(30:00|29:5\d)$/
  );

  await page.clock.fastForward("12:00:00");
  await page.reload();

  await expect(timer).toHaveClass(/completed/);
});
