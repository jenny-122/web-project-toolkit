import { test, expect } from "@playwright/test";

const mobileBreakpoint = 640;
const viewportHeight = 900;
const widths = [320, 390, mobileBreakpoint, mobileBreakpoint + 1, 768, 1440, 1920, 2560, 3440, 3840];

for (const width of widths) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`layout at ${width}px in ${colorScheme} mode`, async ({ page }) => {
      await page.setViewportSize({ width, height: viewportHeight });
      await page.emulateMedia({ colorScheme });
      await page.goto("/");
      const gear = page.locator(".appearance-settings-button");
      const toggle = page.locator(".appearance-toggle");
      const heading = page.locator(".toolkit-header__heading");

      await expect(gear).toBeVisible();
      await expect(toggle).toBeVisible();
      const bounds = await page.evaluate(() => {
        const rect = (selector: string) =>
          document.querySelector(selector)!.getBoundingClientRect().toJSON();
        return {
          gear: rect(".appearance-settings-button"),
          toggle: rect(".appearance-toggle"),
          heading: rect(".toolkit-header__heading"),
          viewport: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          gutter: parseFloat(getComputedStyle(document.querySelector(".toolkit-page")!).paddingLeft),
          rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
        };
      });
      const { gear: left, toggle: right, heading: title, viewport, scrollWidth, gutter, rem } = bounds;
      expect(scrollWidth).toBeLessThanOrEqual(viewport);
      expect(gutter).toBeCloseTo(Math.max(rem, Math.min(width * 0.02, 2 * rem)), 1);
      expect(left.left).toBeCloseTo(gutter, 0);
      expect(viewport - right.right).toBeCloseTo(gutter, 0);
      expect((title.left + title.right) / 2).toBeCloseTo(viewport / 2, 0);
      if (width <= mobileBreakpoint) {
        expect(title.top).toBeGreaterThanOrEqual(left.bottom);
      } else {
        expect(title.left).toBeGreaterThanOrEqual(left.right);
        expect(title.right).toBeLessThanOrEqual(right.left);
      }

      await gear.click();
      const panel = page.locator(".appearance-panel");
      await expect(panel).toBeVisible();
      const popup = (await panel.boundingBox())!;
      expect(popup.x).toBeGreaterThanOrEqual(0);
      expect(popup.x + popup.width).toBeLessThanOrEqual(viewport);
      await page.keyboard.press("Escape");
      await expect(panel).toBeHidden();

      const previousMode = await page.locator("html").getAttribute("data-mode");
      await toggle.click();
      await expect(page.locator("html")).toHaveAttribute("data-mode", previousMode === "dark" ? "light" : "dark");
      await toggle.click();
      await expect(heading).toBeVisible();
      await test.info().attach("viewport", {
        body: await page.screenshot({ animations: "disabled" }),
        contentType: "image/png",
      });
    });
  }
}
