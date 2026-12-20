# web-project-toolkit

a collection of reusable files, templates, and notes from my web development projects.

## repository layout

```text
web-project-toolkit/
├── templates/
│   ├── appearance/
│   ├── layout/
│   └── github-pages/
├── examples/
│   └── appearance-demo/
├── tests/
└── docs/
```

## templates

- `templates/appearance/`: themes, fonts, search highlight colors, and browser preferences. Periwinkle is the default theme.
- `templates/layout/`: responsive header and configurable page gutters.
- `templates/github-pages/deploy-pages.yml`: separate build and deployment jobs for Vite projects on GitHub Pages.

See [appearance settings](docs/appearance.md) and [responsive header](docs/header.md) for usage.

## local development

```sh
npm install
npm run dev
```

The local demo is in `examples/appearance-demo/`.

## testing

```sh
npm run check
npm run build
npx playwright install chromium
npm run test:layout
npx playwright show-report
```

The Playwright tests check the shared layout across viewport sizes, both appearance modes, and saved theme preferences. Screenshots are attached to the report.

## using the toolkit

Install the repository as a Git dependency in a Vite project. Pin the dependency to a commit for reproducibility.

```ts
import "web-project-toolkit/appearance.css";
import "web-project-toolkit/layout.css";
import { mountAppearanceSettings } from "web-project-toolkit/settings";
```

Each project can override the shared responsive sizing and CSS custom properties and define its own content layout. Responsive buttons, icons, page typography, and gutters are enabled by default; role-specific title, caption, and input sizing properties are available for application content. Multiple settings panels share document appearance and can be removed independently using the returned `destroy()` function. See [appearance settings](docs/appearance.md) for configuration and lifecycle details.

For GitHub Pages, copy the deployment workflow, check its branch and build commands, set the Vite base path, and enable GitHub Actions as the Pages source. The workflow expects a build output in `dist/`.

## limitations

GitHub Pages serves static files. Applications that need a server, authentication, or persistent shared storage require additional services. Browser-based processing also depends on the device's available memory.

## references

See [docs/references.md](docs/references.md) for links to the tools and documentation used in this repository.
