# Mes Repas

Planning de repas hebdo et liste de courses générée automatiquement. PWA mobile, données stockées localement (localStorage), sans compte ni serveur.

## Lancer en local

```bash
npm install
npm run dev        # http://localhost:5173 (et l'adresse réseau affichée, pour le téléphone)
```

Hébergement : un push sur `main` déploie automatiquement sur GitHub Pages (`.github/workflows/deploy.yml`).

Version de production (avec service worker / mode hors ligne) :

```bash
npm run build
npm run preview    # http://localhost:4173
```

## Structure

- `src/storage.js` – lecture/écriture localStorage (clé `mes-repas.v1`)
- `src/lib/shopping.js` – agrégation des ingrédients, conversions g/kg et ml/cl/l, export texte
- `src/lib/week.js` – semaines ISO
- `src/lib/samples.js` – recettes d'exemple chargées au premier lancement
- `src/views/` – Planning, Recettes (+ formulaire), Courses
