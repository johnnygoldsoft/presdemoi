# Suivi de projet — Presdemoi

> Journal des actions réalisées et de l'avancement des phases.
> Dernière mise à jour : 27/12/2026
> Branche de travail : `feat/web-mvp`
> Plan de référence : [`PLAN_WEB_REACT.md`](./PLAN_WEB_REACT.md)

---

## 1. Avancement des phases — Web React

| Phase | Intitulé | Statut | Estimation | Commentaire |
| --- | --- | --- | --- | --- |
| 0 | Cadrage & validation | ✅ Terminé | 0,5 j | Valeurs par défaut validées, catégorie Tech / Wi-Fi retirée, interface FR + EN |
| 1 | Fondations techniques & i18n | ✅ Terminé | 1 j | Tailwind 4, Leaflet, PWA, i18n FR/EN, écran d'accueil, tests |
| 2 | Carte interactive | ⏳ À faire | 1,5 j | Leaflet plein écran, géolocalisation, clustering, sélecteur de ville |
| 3 | Couche services OSM & cache | ⬜ À faire | 2 j | Overpass, Nominatim, cache, Haversine |
| 4 | Fonctionnalités métier | ⬜ À faire | 2 j | Filtres, rayon, recherche, fiches lieux, itinéraires |
| 5 | Finition UX, PWA & responsive | ⬜ À faire | 1,5 j | États, accessibilité, PWA |
| 6 | Tests & qualité | ⬜ À faire | 1 j | Unitaires, composants, E2E Playwright |
| 7 | Déploiement & documentation | ⬜ À faire | 0,5–1 j | Vercel, README, captures |

Légende : ✅ Terminé · 🔄 En cours · ⏳ À faire (prochaine étape) · ⬜ À faire

---

## 2. Journal des actions effectuées

| Date | Étape | Action effectuée | Fichiers / commit | Statut |
| --- | --- | --- | --- | --- |
| 27/12/2026 | Initialisation | Création des scaffolds `frontend/` (React 19 + TS + Vite) et `mobile/` (Flutter), vérification des builds, commit initial poussé sur `main` | `08ca172` | ✅ |
| 27/12/2026 | Planification | Analyse du document technique, rédaction du plan web React avec valeurs par défaut et bilinguisme FR/EN ; retrait de la catégorie Tech / Wi-Fi ; copie du plan dans le dépôt | `docs/suivi/PLAN_WEB_REACT.md` | ✅ |
| 27/12/2026 | Phase 1 | Création de la branche `feat/web-mvp` et du dossier de suivi `docs/suivi/` | `docs/suivi/` | ✅ |
| 27/12/2026 | Phase 1 | Installation des dépendances : Tailwind CSS 4 + plugin Vite, Leaflet, React-Leaflet, leaflet.markercluster, vite-plugin-pwa, Vitest, Testing Library, jsdom, Playwright | `frontend/package.json` | ✅ |
| 27/12/2026 | Phase 1 | Nettoyage du template Vite (suppression de `App.css`, logo React, logo Vite, image hero) | `frontend/src/` | ✅ |
| 27/12/2026 | Phase 1 | Configuration Vite : Tailwind, PWA (manifest, Service Worker, icônes) et Vitest (jsdom, setup) | `frontend/vite.config.ts` | ✅ |
| 27/12/2026 | Phase 1 | Génération de l'identité visuelle : `favicon.svg`, icônes PNG 192/512, icône maskable, apple-touch-icon, favicon 32 | `frontend/public/` | ✅ |
| 27/12/2026 | Phase 1 | Design system : tokens Tailwind (`@theme`) aux couleurs du Togo, styles de base, métadonnées `index.html` en français | `frontend/src/index.css`, `frontend/index.html` | ✅ |
| 27/12/2026 | Phase 1 | Mise en place de l'i18n : dictionnaires `fr` (défaut) et `en`, provider, hook `useI18n`, persistance `localStorage` (`presdemoi.lang`), mise à jour de `<html lang>` | `frontend/src/i18n/` | ✅ |
| 27/12/2026 | Phase 1 | Données de base : 4 catégories (Santé, Banques & transfert, Carburant, Alimentation) avec tags OSM, 2 zones pilotes (Lomé par défaut, Sotouboua) | `frontend/src/lib/` | ✅ |
| 27/12/2026 | Phase 1 | Écran d'accueil de base : en-tête avec sélecteur de langue FR/EN, hero, aperçu de carte illustratif, statistiques, grille des catégories, zones pilotes, pied de page avec attribution OSM | `frontend/src/features/home/HomePage.tsx`, `frontend/src/components/` | ✅ |
| 27/12/2026 | Phase 1 | Tests : 4 fichiers, 12 tests (dictionnaires FR/EN, bascule de langue, persistance, écran de base, catégories/zones) — tous verts | `frontend/src/**/*.test.*` | ✅ |
| 27/12/2026 | Phase 1 | Vérifications : `npm run build` ✅, `npm test` ✅ (12 tests), `npm run lint` ✅, contrôle visuel navigateur FR/EN ✅ | — | ✅ |
| 27/12/2026 | Documentation | Mise à jour du README frontend (scripts, structure, APIs) | `frontend/README.md` | ✅ |
| 27/12/2026 | Phase 1 | Commit de la phase 1 et publication sur `origin/feat/web-mvp` | `9fba42d` | ✅ |

---

## 3. Décisions et points de repère

- **Langue** : français par défaut, anglais disponible via le sélecteur de l'en-tête ; choix mémorisé dans `localStorage` sous la clé `presdemoi.lang`.
- **Catégories retenues** : Santé (`#d21034`), Banques & transfert (`#b7791f`), Carburant (`#2563eb`), Alimentation (`#0f8a5f`). Catégorie Tech / Wi-Fi retirée du périmètre.
- **Zones** : Lomé `6.1375, 1.2125` (par défaut, zoom 12), Sotouboua `8.5667, 0.9833` (zoom 14).
- **PWA** : `vite-plugin-pwa` avec `registerType: 'autoUpdate'`, manifest FR, thème `#006a4e`.
- **leaflet.markercluster v2.0.0** : ne fournit que `dist/MarkerCluster.Default.css` (pas de `MarkerCluster.css`).
- **Tests** : Vitest + Testing Library + jsdom ; les tests sont colocalisés à côté du code.

---

## 4. Commandes utiles

```bash
# Frontend
cd frontend
npm run dev        # serveur de développement (http://localhost:5173)
npm run build      # typecheck + build production + PWA
npm test           # tests Vitest
npm run lint       # oxlint

# Git
git status
git log --oneline
```

---

## 5. Prochaines actions (Phase 2 — Carte interactive)

1. Créer `features/map/MapView.tsx` avec Leaflet / React-Leaflet plein écran (fond OSM, attribution, zoom, échelle).
2. Ajouter la géolocalisation navigateur (`navigator.geolocation`) avec états accordée / refusée / indisponible et repli sur la ville par défaut.
3. Implémenter le clustering des marqueurs (`leaflet.markercluster`) et les marqueurs colorés par catégorie.
4. Ajouter le sélecteur de ville (Lomé / Sotouboua) et le recentrage.
5. Adapter l'interface mobile (panneau / bottom sheet).
6. Remplacer l'aperçu illustratif de l'accueil par la carte réelle.
