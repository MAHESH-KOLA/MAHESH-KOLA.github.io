# Maintaining the site

Notes for updating the portfolio. Visitors can ignore this file.

## Files
```
index.html          all content (edit text here)
css/style.css       design system, layout, animations, light/dark themes
js/main.js          neural-network hero canvas, reveals, case-study modal, theme, etc.
assets/
  Mahesh_Kola_Resume.pdf      linked from the "Résumé" buttons
  certificates/*.pdf          linked from each certificate's "View" link
  img/                        photo, favicons, og-image.png (link-preview image)
```

## Publishing changes
The site is served by GitHub Pages from the `main` branch, root folder. Push or upload changed files and the live site updates in about a minute (press Ctrl+F5 if you still see the old version).

```bash
git add .
git commit -m "Update"
git push
```

## Common updates
- **New résumé:** replace `assets/Mahesh_Kola_Resume.pdf` and keep the same file name.
- **New certificate:** copy a `<article class="cert">` block in the *Learning* section, then update the "9 courses · 122+ hours" line.
- **Problem counts (LeetCode, GFG):** search `800+`, `850+` and `1,600+` in `index.html`.
- **Case studies:** each card in the *Work* section has a `<template class="case__detail">` that holds the pop-up content.

## Custom domain
The address `https://mahesh-kola.github.io/` is set in `index.html` in `og:url`, `og:image`, `canonical`, and `url`/`image` in the JSON-LD. If you move to a custom domain, replace it in those places. LinkedIn and WhatsApp previews need an absolute URL to show the card.

## Handy links
- `?theme=light` opens the site in light mode.
- `#case-purview` opens a case study directly. The other IDs are `isaac`, `aidf`, `oneforma`, `radar` and `centaurus`.
