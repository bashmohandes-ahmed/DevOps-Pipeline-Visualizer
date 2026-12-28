# DevOps Pipeline Visualizer

**Design a CI/CD pipeline as stages and steps, then export it as YAML.**
A dependency-free single-page tool: plain HTML, CSS and JavaScript, no
build step and nothing to install.

## Features

- **Stage editor** — add, remove and reorder pipeline stages with the
  ↑/↓ controls; add and delete steps inside each stage.
- **Validation** — empty or duplicate stage names and empty/overlong
  steps are rejected with an inline status message.
- **YAML export** — quoted, injection-safe YAML in a dialog with a
  one-click copy button (Escape closes it). The export is a generic
  stage/step document, not a ready-to-run GitHub Actions/GitLab/Azure
  workflow file.
- **Persistence** — your pipeline is saved in `localStorage` and
  restored on reload.
- **Accessible** — labelled controls, an aria-live status region,
  visible focus rings and reduced-motion support.

Not implemented (yet): drag-and-drop, image/Markdown export, and
best-practice suggestions.

## Quick Start

```bash
git clone https://github.com/bashmohandes-ahmed/DevOps-Pipeline-Visualizer.git
cd DevOps-Pipeline-Visualizer
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` directly in a browser also works.

## Tests

```bash
node --test tests/pipeline.test.js
```

## Project structure

```
index.html          Page, styles and UI wiring
js/pipeline.js      Pure model: validation, YAML export, storage parsing
tests/              node:test suite for js/pipeline.js
```

## Author

**Ahmed Farag** — Computer & Telecommunication Engineering student, Mansoura National University.
[GitHub](https://github.com/bashmohandes-ahmed) · [Portfolio](https://bashmohandes-ahmedgithubio.vercel.app) · [LinkedIn](https://www.linkedin.com/in/ahmed-f-208266329/)

## License

MIT — see [LICENSE](LICENSE).
