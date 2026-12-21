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

`toolkit-page` uses the full available width with equal horizontal gutters. The default `--page-gutter: clamp(1rem, 2vw, 4rem)` keeps each gutter between 1rem and 4rem. Override the custom property in application CSS to change the spacing. `layout.css` imports the page styles; `page.css` can also be imported on its own. Each application can use a narrower inner container for reading or other tasks, such as a PDF text preview. Use `padding-block` for vertical application spacing to avoid overriding the shared horizontal gutters.

The header reserves the same width as the appearance buttons (`--appearance-button-width`, 2.75rem on smaller viewports, scaling to 9rem on wide displays). Override it in application CSS to resize both. The header uses `--toolkit-heading-size` and `--toolkit-heading-line-height`. The header column and row gaps default to `--toolkit-section-spacing`, and can be overridden with `--header-column-gap` and `--header-row-gap`. The subtitle uses `--header-subtitle-margin` (default 0.5rem). The single-column layout breakpoint remains 640px.

## responsive sizing

At 1024px and wider, the shared page and appearance properties scale fluidly up to their maximum values. They are enabled by default through the existing imports.

| Custom property | Small viewport | Wider viewport |
| --- | --- | --- |
| `--toolkit-body-size` | 1rem | clamp(1rem, 1.25vw, 2.625rem) |
| `--toolkit-heading-size` | 1.5rem | clamp(1.5rem, 2.1vw, 4.25rem) |
| `--toolkit-content-title-size` | 1.125rem | clamp(1.125rem, 1.45vw, 3rem) |
| `--toolkit-input-height` | 2.75rem | clamp(2.75rem, 3.6vw, 7.5rem) |
| `--toolkit-button-label-size` | 0.39 × input height | 0.39 × input height |
| `--toolkit-section-spacing` | 0.75rem | clamp(0.75rem, 0.9vw, 1.75rem) |

The page class applies the shared body size and `--toolkit-line-height` (1.45). Content title, caption (0.9em), and input height properties are available for applications to use on their own elements; individual links and inputs are not globally resized. For text buttons sized with `--toolkit-input-height`, apply `font-size: var(--toolkit-button-label-size)` after `font: inherit` to preserve the default 39% label-to-height ratio. Override `--toolkit-button-label-ratio` to adjust it. The content title and header line heights default to 1.3 and 1.2 respectively. Existing application styles can override the defaults after importing the toolkit.

## testing the layout

```sh
npm install
npx playwright install chromium
npm run test:layout
npx playwright show-report
```

The tests check equal gutters, centered headings, control and dropdown placement, overflow, and theme toggling across mobile and wide desktop viewport sizes. Each passing test attaches a screenshot to the report. The same suite runs in GitHub Actions. The local test server defaults to `127.0.0.1:4173`; set `TEST_HOST` or `TEST_PORT` to override it.
