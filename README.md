# Abbas portfolio

Personal portfolio for S M Abbas S, Odoo Technical & Functional Developer.
Static HTML, CSS and JavaScript; no build or dependencies required.

## Preview

Run `python3 -m http.server 8770` in this directory, then open http://localhost:8770.

## Edit

- Home, dashboard, FAQ and their metadata: `index.html`.
- App cards, demo archive and catalog metadata: `projects.html`.
- Design (white, ink and logo gold; light and dark theme; responsive layout): `css/site.css`. The font is self-hosted in `assets/fonts/`.
- Theme toggle, mobile menu, galleries, app search and enquiry form: `js/site.js`.
- Home page pictures: `assets/img/portrait-hero.webp` and the six `assets/img/preview-*.webp` screens. Use complete 16:9 screenshots, never cropped ones, and update the no-script copy too.
- Catalog screenshots: the first picture of each gallery also has a 960 px copy with the same name in `assets/img/small/`, listed in its `srcset`.
- App icons: `assets/icons/<app id>.webp` (128 px), used on both pages.
- Latest-release video: `assets/video/` (720p H.264, faststart) with its WebP poster in `assets/img/`.
- App screenshots: `assets/img/`. Portrait: `assets/img/portrait-v5.webp` and its small variant.
- For a new release, update the home spotlight, numbers, recent releases, catalog card, structured data and sitemap.

The contact form prepares an email draft or a WhatsApp message.
It does not submit to a server. No placeholder testimonials are displayed.

## Publish

GitHub Pages serves this repository from `main`. Push reviewed changes to publish.
Increment the CSS and JS query versions on all four HTML pages when their shared stylesheet or script changes.

## Accessibility

Semantic landmarks, a single primary heading, labeled form fields, native validation,
visible focus rings, skip navigation, keyboard-accessible gallery controls,
Escape-to-close mobile navigation, reduced-motion support and dark/light themes.
Essential content stays visible when JavaScript is unavailable.
