import { test, expect } from "@playwright/test";

test.describe("TaskFlow Authentication", () => {
  test("redirects unauthenticated users to login", async ({ page }) => {
    // Try accessing a protected page.
    await page.goto("/dashboard");

    // Verify authentication redirects to login.
    await expect(page).toHaveURL(/\/login(?:[/?#]|$)/);

    // Verify the login form exists.
    await expect(page.locator('input[type="email"]')).toBeVisible();

    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test("registration page is accessible", async ({ page }) => {
    await page.goto("/register");

    await expect(page).toHaveURL(/\/register(?:[/?#]|$)/);

    // Verify a registration form is visible.
    await expect(page.locator("form")).toBeVisible();
  });
});
