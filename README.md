# Harjeet Singh Yadav — Personal Website

**Live Website:** [https://harjeet-blue.github.io/](https://harjeet-blue.github.io/)

Personal portfolio website for **Harjeet Singh Yadav** — Software Engineer III at Google (Cloud Console Intelligence Team).

## Architecture

- **Zero-framework static site**: Pure semantic HTML5 (`index.html`), Vanilla CSS (`css/styles.css`), and lightweight Vanilla JavaScript (`js/scripts.js`).
- **Typography**: Google Fonts (`Newsreader`, `Plus Jakarta Sans`, `Inter`, and `JetBrains Mono`) with crisp inline SVGs for all icons.
- **Themes**: Warm-ivory editorial light theme by default with a persistent slate-charcoal dark theme toggle (`localStorage`).
- **Accessibility & UX**: Keyboard focus management, skip-to-content link, scrollspy navigation, responsive mobile drawer, one-click email copy with live announcements, and progressive `IntersectionObserver` scroll reveals honoring `prefers-reduced-motion`.

## Local Preview

Serve the repository root with any static HTTP server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.
