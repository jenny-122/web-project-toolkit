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

## testing the layout

```sh
npm install
npx playwright install chromium
npm run test:layout
npx playwright show-report
```

The tests check equal gutters, centered headings, control and dropdown placement, overflow, and theme toggling across mobile and wide desktop viewport sizes. Each passing test attaches a screenshot to the report. The same suite runs in GitHub Actions.
