# DELTA Monitoring — Refonte 1 (style CARTO)

Proposition de refonte du site DELTA Monitoring : méga-menu, animations par onglet, cadre logique au défilement, carte du monde des clients, assistant en ligne. Français d'abord, anglais en second.

- Accueil FR : `refonte-1-carto/index.html`
- Accueil EN : `refonte-1-carto/en/index.html`
- Sources : `refonte-1-carto/src` (modifier puis lancer `node build.js && node extra.js` dans `refonte-1-carto`)

Notes : les captures du logiciel datent de 2022 (données d'exemple). Les visuels animés et la carte sont des illustrations. Le formulaire de contact ouvre la messagerie.

Pages : accueil, Plateforme (+ 8 pages de modules), Solutions, Clients (+ 10 études de cas), Ressources (+ 12 articles), Contact, et 3 pages légales (conditions générales, confidentialité, SLA), en français et en anglais. Les pages supplémentaires sont générées par `extra.js` à partir de `src/content.json`.
