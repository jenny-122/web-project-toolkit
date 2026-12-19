# web-project-toolkit

A collection of reusable files, templates, and notes from my web development projects.

## Contents

| Directory | Purpose |
|---|---|
| `templates/` | Starting files and configurations for new projects |
| `examples/` | Small demos to test reusable components |
| `docs/` | Setup instructions, references, limitations, and troubleshooting notes |

I plan to add reusable CSS themes, font settings, appearance controls, and small examples as I separate them from the original projects.

## Current templates

### GitHub Pages deployment

`templates/github-pages/deploy-pages.yml`

A GitHub Actions workflow for deploying Vite projects to GitHub Pages. It uses separate build and deployment jobs.

Before using it in another project:

1. Copy the file to `.github/workflows/deploy-pages.yml`.
2. Check the branch name and build commands.
3. Configure Vite's `base` path for the repository.
4. Enable GitHub Actions as the Pages deployment source.
5. Check the workflow after the first deployment.

The workflow assumes the project builds successfully into a `dist/` directory.

### Appearance settings

`templates/appearance/`

Reusable themes, fonts, settings controls, and browser preferences. See [docs/appearance.md](docs/appearance.md) for setup notes.

To run the example locally:

```sh
npm install
npm run check
npm run dev
```

The demo is in `examples/appearance-demo/`.

## Design and customization

I want the appearance settings to be reusable without requiring each project to use the same layout.

The initial components I'm interested in preserving are:

- Periwinkle (default), Nord, and Catppuccin themes
- Light, dark, and system appearance
- Font selection
- Search highlight colors
- Responsive layouts
- Settings panel behavior

Some components may need to be adjusted for the application. For example, my literature database uses more horizontal space than my PDF converter.

## Limitations

This setup is intended primarily for small static websites and browser-based applications.

GitHub Pages does not provide a persistent application backend. Projects requiring server-side processing, private storage, or user authentication may need additional services.

Browser-based applications also depend on the user's device for processing and memory. This matters for tasks such as extracting text from large PDFs.

I will document limitations as they become relevant to actual projects.

## Documentation

See [docs/references.md](docs/references.md) for documentation links and notes about adapting reusable code.

## Status

This repository is a work in progress. I plan to add and test reusable components incrementally as I use them in other projects.
