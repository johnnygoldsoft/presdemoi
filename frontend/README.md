# presdemoi — Frontend web (React / TypeScript)

Portail web de l'**Annuaire & Carte de Services Locaux** : carte interactive Leaflet, recherche de services à proximité via les APIs ouvertes OpenStreetMap (Overpass + Nominatim), interface bilingue **français (défaut) / anglais**.

Stack : React 19, TypeScript 7, Vite 8, Tailwind CSS 4, Leaflet + React-Leaflet, `vite-plugin-pwa`, Vitest + Testing Library.

## Démarrer

```bash
npm install
npm run dev        # http://localhost:5173
```

## Scripts

| Script | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement Vite |
| `npm run build` | Vérification TypeScript + build de production (`dist/`) avec Service Worker PWA |
| `npm run preview` | Prévisualiser le build de production |
| `npm test` | Tests unitaires et de composants (Vitest) |
| `npm run test:watch` | Tests en mode watch |
| `npm run lint` | Analyse statique (oxlint) |

## Structure

```
src/
  app/              # (à venir) providers, routing
  components/       # BrandMark, LanguageSwitcher, AppHeader, AppFooter
  features/home/    # Écran d'accueil (phase 1)
  i18n/             # fr (défaut) + en, provider, hook useI18n()
  lib/              # catégories OSM, zones pilotes, (à venir) haversine…
  test/             # configuration et utilitaires de test
  App.tsx           # composition de l'application
  index.css         # Tailwind CSS 4 + tokens de design (@theme)
```

## Données & APIs (prévu aux phases suivantes)

- **Tuiles** : OpenStreetMap (`tile.openstreetmap.org`) — attribution obligatoire, cache limité.
- **POI** : Overpass API par zone + catégories, avec cache.
- **Recherche** : Nominatim, soumission manuelle uniquement (max 1 req/s).
- Catégories MVP : Santé, Banques & transfert, Carburant, Alimentation.

## Documentation projet

- Plan web React : `../docs/suivi/PLAN_WEB_REACT.md`
- Suivi des actions : `../docs/suivi/SUIVI_PROJET.md`
