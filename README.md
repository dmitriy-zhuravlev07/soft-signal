# Soft Signal

Soft Signal is an interactive landing page for a fictional social media studio. The portfolio project explores how a service business can show its work, explain its pricing, and guide a visitor from the first impression to a project brief.

[Open the live demo](https://soft-signal-agency.vercel.app/)

![Soft Signal landing page artwork](assets/img/og.jpg)

## Features

- **Responsive navigation.** Wide screens use a slide deck with section links, wheel gestures, and keyboard navigation. Phones and tablets use a vertically scrolling page with a compact menu.
- **Interactive examples.** A three-round game lets visitors compare creative approaches, and a case carousel shows sample campaigns for skincare, coffee, and sneakers.
- **Pricing calculator.** Visitors can start with a preset, adjust deliverables, and carry the calculated monthly price and selected services into the project brief.
- **Simulated conversations.** The FAQ uses scripted replies. The project brief validates entries in the browser and displays a demo confirmation. The studio, case studies, and performance figures are fictional.

## Tech stack

- **HTML5** for document structure, navigation, form controls, and native dialogs.
- **CSS** for responsive layouts, component styling, and motion.
- **Vanilla JavaScript** for slide navigation, interactive sections, form validation, and the Canvas 2D pricing animation.
- **Python 3** for the optional development server in `tools/serve.py`.

The website runs on browser APIs and static assets. It has no frontend framework, build step, runtime package dependencies, or backend. The demo form does not transmit or store submissions.

## Run locally

From the project root, start the preview server with Python 3.

```sh
python3 tools/serve.py
```

On Windows, use `py tools/serve.py`. Open [http://127.0.0.1:4180](http://127.0.0.1:4180/). To choose another port, pass it as the first argument. The preview server disables caching so edits are visible on reload.

## Project structure

| Path | Purpose |
| --- | --- |
| `index.html` | Page structure, section anchors, form, and social preview metadata |
| `404.html` | Page shown for addresses that do not exist |
| `css/base.css` | Fonts, shared styles, navigation, and slide layout |
| `css/slides.css` | Section-specific styles and responsive adjustments |
| `js/` | Slide controller and scripts for individual sections |
| `assets/` | Site artwork, local fonts, and font license files |
| `tools/serve.py` | Local preview server |

## Deployment

Serve the contents of the project root with any static host. Keep the relative paths between `index.html`, `css/`, `js/`, and `assets/` intact. Vercel, Netlify and GitHub Pages show `404.html` for missing addresses on their own; the page loads its files from the site root, so it also works for deep links. The preview server returns it too. For GitHub Pages, the root of the publishing branch is the site entry point. If the site moves to another address, update `og:url` and `og:image` in `index.html`; both hold the full URL.

## Credits

The site bundles [Geologica](assets/fonts/OFL-Geologica.txt) and [Onest](assets/fonts/OFL-Onest.txt) under the SIL Open Font License.

## Copyright

Copyright © 2026 Dmytro Zhuravlov. All rights reserved. See [LICENSE](LICENSE).
