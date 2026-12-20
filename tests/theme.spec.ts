import { test, expect } from "@playwright/test";
import { fileURLToPath } from "node:url";

const settingsModule = `/@fs${fileURLToPath(new URL("../templates/appearance/settings.ts", import.meta.url))}`;

test("periwinkle is first and the default for a fresh visitor", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "periwinkle");
  await page.getByRole("button", { name: "Settings" }).click();
  const theme = page.getByLabel("Theme", { exact: true });
  await expect(theme).toHaveValue("periwinkle");
  await expect(theme.locator("option")).toHaveText(["Periwinkle", "Catppuccin", "Nord"]);
});

for (const theme of ["nord", "catppuccin", "periwinkle"]) {
  test(`saved ${theme} preference survives reload`, async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByLabel("Theme", { exact: true }).selectOption(theme);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  });
}

test("invalid preferences fall back without changing valid saved fields", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("web-project-toolkit:demo", JSON.stringify({
      theme: "invalid", appearance: "dark", font: "invalid", highlight: "pink",
    }));
  });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "periwinkle");
  await expect(page.locator("html")).toHaveAttribute("data-mode", "dark");
  await expect(page.locator("html")).toHaveAttribute("data-font", "arial");
  await expect(page.locator("html")).toHaveAttribute("data-highlight", "pink");
});

test("mounted panels synchronize settings and keep unique label references", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(async (moduleUrl) => {
    const { mountAppearanceSettings } = await import(moduleUrl);
    const second = document.createElement("div");
    second.id = "second-settings";
    document.body.append(second);
    mountAppearanceSettings(second, {
      storageKey: "second:appearance",
      showHighlight: true,
      defaults: { theme: "nord" },
    });
  }, settingsModule);

  const first = page.locator("#settings");
  const second = page.locator("#second-settings");
  await first.getByRole("button", { name: "Settings" }).click();
  await expect(first.getByLabel("Theme", { exact: true })).toHaveValue("periwinkle");
  await first.getByLabel("Theme", { exact: true }).selectOption("catppuccin");
  await page.keyboard.press("Escape");
  await second.getByRole("button", { name: "Settings" }).click();
  await expect(second.getByLabel("Theme", { exact: true })).toHaveValue("catppuccin");
  await second.getByLabel("Appearance", { exact: true }).selectOption("dark");
  await second.getByLabel("Highlight", { exact: true }).selectOption("aqua");
  await page.keyboard.press("Escape");
  await first.getByRole("button", { name: "Settings" }).click();
  await expect(first.getByLabel("Appearance", { exact: true })).toHaveValue("dark");
  await expect(first.getByLabel("Highlight", { exact: true })).toHaveValue("aqua");
  await expect(page.locator("html")).toHaveAttribute("data-highlight", "aqua");

  const ids = await page.locator(".appearance-controls [id]").evaluateAll(elements =>
    elements.map(element => element.id),
  );
  expect(new Set(ids).size).toBe(ids.length);
  const saved = await page.evaluate(() => [
    localStorage.getItem("web-project-toolkit:demo"),
    localStorage.getItem("second:appearance"),
  ]);
  expect(saved[0]).not.toBeNull();
  expect(saved[0]).toBe(saved[1]);

  await page.evaluate(async (moduleUrl) => {
    const { mountAppearanceSettings } = await import(moduleUrl);
    const { destroy } = mountAppearanceSettings(document.querySelector("#second-settings")!, {
      storageKey: "second:appearance",
    });
    destroy();
  }, settingsModule);
  await expect(second.locator(".appearance-controls")).toHaveCount(0);
  await expect(first.getByLabel("Theme", { exact: true })).toHaveValue("catppuccin");
  await first.getByLabel("Theme", { exact: true }).selectOption("nord");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "nord");
});

test("destroy removes listeners and permits a fresh mount", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const result = await page.evaluate(async (moduleUrl) => {
    const { mountAppearanceSettings } = await import(moduleUrl);
    const host = document.querySelector<HTMLElement>("#settings")!;
    // mounting in the same host replaces the demo mount
    const { destroy } = mountAppearanceSettings(host, {
      storageKey: "cleanup:test", defaults: { theme: "nord" },
    });
    const button = host.querySelector<HTMLButtonElement>(".appearance-settings-button")!;
    const panel = host.querySelector<HTMLElement>(".appearance-panel")!;
    const toggle = host.querySelector<HTMLButtonElement>(".appearance-toggle")!;
    button.click();
    const initial = document.documentElement.dataset.theme;
    destroy();
    destroy();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    document.body.click();
    toggle.click();
    return { initial, panelHidden: panel.hidden, empty: !host.firstElementChild };
  }, settingsModule);
  expect(result).toEqual({ initial: "nord", panelHidden: false, empty: true });
  await expect(page.locator("html")).toHaveAttribute("data-mode", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  // allow the media change event to run before checking the document
  await page.evaluate(() => new Promise<void>(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  ));
  await expect(page.locator("html")).toHaveAttribute("data-mode", "light");
  await page.evaluate(async (moduleUrl) => {
    const { mountAppearanceSettings } = await import(moduleUrl);
    mountAppearanceSettings(document.querySelector("#settings")!, {
      storageKey: "cleanup:test", defaults: { theme: "catppuccin" },
    });
  }, settingsModule);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "catppuccin");
  await expect(page.locator("html")).toHaveAttribute("data-mode", "dark");
  await page.getByRole("button", { name: "Settings" }).click();
  await expect(page.getByLabel("Theme", { exact: true })).toHaveValue("catppuccin");
});

test("theme palettes preserve their original appearance", async ({ page }) => {
  await page.goto("/");
  const palettes = await page.evaluate(() => {
    const root = document.documentElement;
    const properties = ["background", "surface", "text", "muted", "border", "link", "visited-link"];
    return ["periwinkle", "catppuccin", "nord"].flatMap(theme =>
      ["light", "dark"].map(mode => {
        root.dataset.theme = theme;
        root.dataset.mode = mode;
        const style = getComputedStyle(root);
        return properties.map(property => style.getPropertyValue(`--${property}-color`).trim());
      }),
    );
  });
  expect(palettes).toEqual([
    ["#fbfcff", "#eef0fa", "#1d2233", "#596179", "#c7cbdd", "#1d2233", "#596179"],
    ["#11131c", "#1a1d2b", "#f2f3ff", "#b9bed6", "#34384d", "#ccccff", "#aeb2ff"],
    ["#eff1f5", "#e6e9ef", "#4c4f69", "#6c6f85", "#ccd0da", "#4c4f69", "#6c6f85"],
    ["#1e1e2e", "#313244", "#cdd6f4", "#a6adc8", "#45475a", "#cdd6f4", "#9399b2"],
    ["#eceff4", "#e5e9f0", "#2e3440", "#4c566a", "#d8dee9", "#2e3440", "#4c566a"],
    ["#2e3440", "#3b4252", "#eceff4", "#d8dee9", "#4c566a", "#eceff4", "#d8dee9"],
  ]);
  await page.evaluate(() => {
    document.documentElement.style.setProperty("--text-color", "#ffffff");
  });
  const link = await page.locator("html").evaluate(root =>
    getComputedStyle(root).getPropertyValue("--link-color").trim(),
  );
  expect(link).toBe("#eceff4");
});

test("the public normalizer validates external settings without changing storage", async ({ page }) => {
  await page.goto("/");
  const result = await page.evaluate(async (moduleUrl) => {
    const { normalizeAppearanceSettings } = await import(moduleUrl);
    const before = localStorage.getItem("web-project-toolkit:demo");
    return {
      normalized: normalizeAppearanceSettings({ theme: "nord", appearance: null, font: "invalid", highlight: "blue" }),
      defaults: normalizeAppearanceSettings(null, { theme: "catppuccin" }),
      unchanged: localStorage.getItem("web-project-toolkit:demo") === before,
    };
  }, settingsModule);
  expect(result).toEqual({
    normalized: { theme: "nord", appearance: "system", font: "arial", highlight: "blue" },
    defaults: { theme: "catppuccin", appearance: "system", font: "arial", highlight: "periwinkle" },
    unchanged: true,
  });
});
