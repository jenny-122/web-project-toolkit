# responsive header

The shared header keeps the gear at the left edge and the mode toggle at the right edge.

On desktop, the title is centered between the controls. At widths of 640px or less, the controls sit above the centered title. Projects can include a subtitle.

```ts
import "web-project-toolkit/appearance.css";
import "web-project-toolkit/layout.css";
import { mountAppearanceSettings } from "web-project-toolkit/settings";
```

```html
<main class="toolkit-page">
  <header class="toolkit-header">
    <div id="appearance-settings" class="toolkit-header__controls"></div>
    <div class="toolkit-header__heading">
      <h1>Project Title</h1>
      <p class="toolkit-header__subtitle">Optional subtitle</p>
    </div>
  </header>
</main>
```

Mount the controls into `#appearance-settings` with a project-specific storage key.

`toolkit-page` uses the full available width with equal horizontal gutters. The default `--page-gutter: clamp(1rem, 2vw, 2rem)` keeps each gutter between 1rem and 2rem. Override the custom property in application CSS to change the spacing. `layout.css` imports the page styles; `page.css` can also be imported on its own. Each application can use a narrower inner container for reading or other tasks, such as a PDF text preview. Use `padding-block` for vertical application spacing to avoid overriding the shared horizontal gutters. The header CSS does not style application content.

The header reserves the same width as the appearance buttons (`--appearance-button-width`, default `2.75rem`). Override it in application CSS to resize both. The header also supports `--header-column-gap` (default `1rem`), `--header-row-gap` (default `0.75rem`), and `--header-subtitle-margin` (default `0.5rem`). The responsive breakpoint remains 640px.

## testing the layout

```sh
npm install
npx playwright install chromium
npm run test:layout
npx playwright show-report
```

The tests check equal gutters, centered headings, control and dropdown placement, overflow, and theme toggling across mobile and wide desktop viewport sizes. Each passing test attaches a screenshot to the report. The same suite runs in GitHub Actions. The local test server defaults to `127.0.0.1:4173`; set `TEST_HOST` or `TEST_PORT` to override it.
