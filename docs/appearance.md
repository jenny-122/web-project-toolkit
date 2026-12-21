# appearance settings

This template provides theme colors, fonts, a settings panel, and browser preferences.

## using it in another Vite project

The files can still be copied directly, or the repository can be installed as a Git dependency and imported through its package exports.

```ts
import "web-project-toolkit/appearance.css";
import { mountAppearanceSettings } from "web-project-toolkit/settings";

const host = document.querySelector<HTMLElement>("#appearance-settings");
if (!host) throw new Error("settings container missing");
mountAppearanceSettings(host, { storageKey: "my-project:appearance" });
```

Add `<div id="appearance-settings"></div>` where the controls should appear.

A unique `storageKey` keeps preferences separate when projects share the same GitHub Pages origin. Use `showHighlight: true` only when the project displays highlighted text.

The theme options are Periwinkle, Catppuccin, and Nord, in that order. The default settings are Periwinkle, System appearance, Arial, and Pastel periwinkle. Previously saved valid preferences take precedence over defaults.

Override individual defaults through the optional `defaults` object:

```ts
const { destroy } = mountAppearanceSettings(host, {
  storageKey: "my-project:appearance",
  showHighlight: true,
  defaults: { theme: "catppuccin" },
});

// when the controls are no longer needed
destroy();
```

Use `normalizeAppearanceSettings(values, defaults?)` from `web-project-toolkit/settings` to validate external or migrated preferences without mounting controls. Invalid or missing fields receive the configured defaults. The function returns the normalized settings and does not read or write browser storage. Map any application-specific legacy aliases before calling it.

Multiple panels in a document share the same appearance. The first mounted panel initializes the settings from its storage key and defaults; later panels use the active settings. Changes are saved to all currently mounted storage keys. Use the same project storage key for panels that should share saved preferences.

Call `destroy()` to remove a panel and its listeners. Mounting again in the same host automatically destroys the previous mount. Destroying the last panel leaves the current appearance applied; a new mount initializes settings from storage again.

Control IDs are generated per mount. Use the `.appearance-settings-button`, `.appearance-toggle`, and `.appearance-panel` classes or accessible labels to locate controls.

The CSS provides theme variables such as `--background-color`, `--surface-color`, and `--text-color`. Each project should keep its own layout and content styles. Override `--highlight-text-color` to customize highlight text; the `--appearance-button-*`, `--appearance-icon-size`, `--appearance-panel-*`, `--appearance-label-*`, `--appearance-select-padding`, and `--appearance-transition-*` properties control the shared settings UI. Existing theme color properties can still be overridden independently.

The appearance controls are square by default, at 2.75rem below 1024px. At 1024px and wider, `--appearance-button-width` becomes `clamp(2.75rem, 4.5vw, 9rem)`. Icons default to 56% of the button width (`--appearance-icon-ratio: 0.56`), including when the button width is overridden. Override the ratio or `--appearance-icon-size` if needed. The settings panel also scales its width and font size independently. Override the same properties in application CSS to customize the defaults.

## limitations

- Appearance is shared document-wide; individual page sections do not have independent themes.
- Preferences are stored in the current browser using `localStorage`.
- The JetBrainsMono Nerd Font loads from a third-party CDN when selected. The demo loads Atkinson Hyperlegible Next from Google Fonts; consumers selecting it should load the font stylesheet themselves. Check the source and license before distributing font files.
- The demo is for local testing; this repository does not automatically deploy it to GitHub Pages.
