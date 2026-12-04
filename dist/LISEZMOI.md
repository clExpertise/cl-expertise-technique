# Nouveau site CL Expertise Technique (style Apple sombre « Dynamic Island », multi-pages)

Ce dossier remplace le contenu de `dist/`. Aucune compilation n'est nécessaire.

## Mise en ligne
1. Vérifier le site en ouvrant `index.html` (ou mieux : un petit serveur local).
2. Remplacer le contenu de `dist/` par le contenu de ce dossier.
3. Envoyer sur la branche `main` : GitHub Pages publie automatiquement.

## Pages
- `index.html` : accueil
- `expertises.html` : vue d'ensemble des 6 expertises
- 6 pages métier (mêmes adresses qu'avant, donc le référencement est conservé)
- `prestations.html` : les 30 prestations, filtrables, avec fiche détaillée (lien direct : `prestations.html#mission-12`)
- `methode.html` : étapes, formats, livrables, FAQ
- `a-propos.html` : Christian Linossier
- `contact.html` : formulaire qui prépare un e-mail (rien n'est stocké)
- `mentions-legales.html`, `confidentialite.html`, `404.html`
- `statistiques.html` : tableau d'audience privé, inchangé

## Modifier le contenu
- Textes et couleurs : `styles.css` (variables en haut du fichier) et les fichiers HTML.
- Catalogue des prestations : `catalogue.js` (fiches) — les cartes HTML de `prestations.html` reprennent ces textes.
- Police Inter hébergée localement (`assets/fonts`, licence OFL) : aucun appel à Google Fonts.
