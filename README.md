# Amit Suthar — One-Page Portfolio & Resume (`amit_portfolio_1`)

Built with **HTML5, CSS3, Bootstrap 5.3.3, SCSS, and Vanilla JavaScript (ES6+)** using Amit Suthar's latest resume details.

## Structure
- `index.html` — Semantic one-page portfolio & resume (About, Experience, Skills with interactive filter, Projects, Education & Certifications, Contact + Print Resume PDF support).
- `scss/` — Modular Sass partials (`_variables.scss`, `_base.scss`, `_components.scss`, `_sections.scss`, `main.scss`).
- `css/main.css` — Compiled CSS so `index.html` opens directly in any browser without a build step.
- `js/main.js` — Scroll progress bar, sticky nav with `IntersectionObserver` scroll-spy, skill category filters, animated counters, copy-to-clipboard toast, print-to-PDF trigger, and `mailto:` contact form.

## Compiling SCSS
If you edit files inside `scss/`, recompile with:
```bash
sass scss/main.scss css/main.css
```
