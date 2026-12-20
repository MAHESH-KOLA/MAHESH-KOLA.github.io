# Mahesh Kola: Portfolio

A fast, single-page portfolio in plain HTML, CSS and JavaScript. There is no build step and nothing to install.

```
index.html          all content (edit text here)
css/style.css       design system, layout, animations, light/dark themes
js/main.js          neural-network hero canvas, reveals, case-study modal, theme, etc.
assets/
  Mahesh_Kola_Resume.pdf      linked from the "Résumé" buttons
  certificates/*.pdf          linked from each certificate's "View" link
  img/                        photo, favicons, og-image.png (link-preview image)
```

## Preview locally
Double-click `index.html`, or serve the folder:

```bash
python -m http.server 8000   # then open http://localhost:8000
```

## Deploy (free)
- **GitHub Pages:** push this folder to a repo named `MAHESH-KOLA.github.io`. The site goes live at `https://mahesh-kola.github.io`.
- **Netlify / Vercel:** drag and drop this folder (Netlify), or import the repo (Vercel). No build command is needed.

The site URL `https://mahesh-kola.github.io/` is already set in `index.html` (`og:url`, `og:image`, `canonical`, and `url`/`image` in the JSON-LD). If you move to a custom domain, replace that address in those places. LinkedIn and WhatsApp previews need an absolute URL to show the card.

## Common updates
- **New résumé:** replace `assets/Mahesh_Kola_Resume.pdf` and keep the same file name.
- **New certificate:** copy a `<article class="cert">` block in the *Learning* section, then update the "9 courses · 122+ hours" line.
- **Problem counts (LeetCode, GFG):** search `800+`, `850+` and `1,600+` in `index.html`.
- **Case studies:** each card in the *Work* section has a `<template class="case__detail">` that holds the pop-up content.

## Handy links
- `index.html?theme=light` opens the site in light mode.
- `index.html#case-purview` opens a case study directly. The other IDs are `isaac`, `aidf`, `oneforma`, `radar` and `centaurus`.
