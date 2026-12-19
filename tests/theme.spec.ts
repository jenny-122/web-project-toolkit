import { test, expect } from "@playwright/test";

test("periwinkle is first and the default for a fresh visitor", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "periwinkle");
  await page.locator("#appearance-button").click();
  const theme = page.locator("#appearance-theme");
  await expect(theme).toHaveValue("periwinkle");
  expect(await theme.locator("option").first().getAttribute("value")).toBe("periwinkle");
});

for (const theme of ["nord", "catppuccin", "periwinkle"]) {
  test(`saved ${theme} preference survives reload`, async ({ page }) => {
    await page.goto("/");
    await page.locator("#appearance-button").click();
    await page.locator("#appearance-theme").selectOption(theme);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  });
}
