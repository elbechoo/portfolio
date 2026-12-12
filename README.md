# Hachem Zenati — portfolio

**FR** · Site personnel : marketing digital et data à Sfax. Projets, services pour les commerces, parcours et contact.
**EN** · Personal site: digital marketing and data in Sfax. Projects, services for local businesses, background and contact.

En ligne / Live: https://elbechoo.github.io/portfolio/ (FR) · https://elbechoo.github.io/portfolio/en/ (EN)

## Structure
- `index.html`, `en/index.html` : pages générées par `build.py` à partir de `content.py` (textes FR et EN).
- `assets/` : styles, script (GSAP, ScrollTrigger, Lenis), polices Sofia Sans, images, CV.
- `automation/contact-to-sheet.gs` : réception du formulaire de contact dans Google Sheets.

## Modifier un texte
1. Éditer `content.py`.
2. `python3 build.py`
3. Commit et push : GitHub Pages publie automatiquement.
