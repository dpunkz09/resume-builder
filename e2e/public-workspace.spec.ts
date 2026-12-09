import { test, expect } from "@playwright/test";

test("public sample changes layout and demonstrates rewriting", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("A better resume");
  await page.getByRole("button", { name: "Classic", exact: true }).click();
  await expect(page.getByRole("button", { name: "Classic", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Show sample rewrite" }).click();
  await expect(page.getByRole("button", { name: "Reset example" })).toBeVisible();
  await page.locator("#templates").getByRole("button", { name: "Free", exact: true }).click();
  await expect(page.locator("#templates article")).toHaveCount(5);
});
test("password visibility control works", async ({ page }) => {
  await page.goto("/login");
  await expect(page.locator("#password")).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(page.locator("#password")).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Hide password" }).click();
  await expect(page.locator("#password")).toHaveAttribute("type", "password");
});
