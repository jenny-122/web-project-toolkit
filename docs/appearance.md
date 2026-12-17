# appearance settings

This template provides theme colors, fonts, a settings panel, and browser preferences.

## using it in another Vite project

1. Copy `templates/appearance/appearance.css` to your project's `src/appearance.css`.
2. Copy `templates/appearance/settings.ts` to `src/settings.ts`.
3. Load the CSS and call `mountAppearanceSettings` from your application code.
4. Add the Atkinson Hyperlegible Next font stylesheet to your HTML, if you want that font option.

```ts
import "./appearance.css";
import { mountAppearanceSettings } from "./settings";

const host = document.querySelector<HTMLElement>("#appearance-settings");
if (!host) throw new Error("settings container missing");
mountAppearanceSettings(host, { storageKey: "my-project:appearance" });
```

Add `<div id="appearance-settings"></div>` where the controls should appear.

A unique `storageKey` keeps preferences separate when projects share the same GitHub Pages origin. Use `showHighlight: true` only when the project displays highlighted text.

The CSS provides theme variables such as `--background-color`, `--surface-color`, and `--text-color`. Each project should keep its own layout and content styles.

## limitations

- The settings assume one settings panel per page.
- Preferences are stored in the current browser using `localStorage`.
- The JetBrainsMono Nerd Font loads from a third-party CDN when selected. Check its source and license before distributing copies of the font files.
- The demo is for local testing; this repository does not automatically deploy it to GitHub Pages.
