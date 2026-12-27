# Suivi de projet — Presdemoi

> Journal des actions réalisées et de l'avancement des phases.
> Dernière mise à jour : 27/12/2026
> Branche de travail : `feat/web-premium-design` (refonte visuelle, à fusionner dans `main` en fin de lot)
> Plan de référence : [`PLAN_WEB_REACT.md`](./PLAN_WEB_REACT.md)

---

## 1. Avancement des phases — Web React

| Phase | Intitulé | Statut | Estimation | Commentaire |
| --- | --- | --- | --- | --- |
| 0 | Cadrage & validation | ✅ Terminé | 0,5 j | Valeurs par défaut validées, catégorie Tech / Wi-Fi retirée, interface FR + EN |
| 1 | Fondations techniques & i18n | ✅ Terminé | 1 j | Tailwind 4, Leaflet, PWA, i18n FR/EN, premier écran, tests |
| 2 | Carte interactive | ✅ Terminé | 1,5 j | Leaflet plein écran, clustering, marqueurs colorés, géolocalisation, sélecteur de ville, bottom sheet mobile |
| 3 | Couche services OSM & cache | ✅ Terminé | 2 j | Overpass + secours, Nominatim throttle 1 req/s, cache TTL, Haversine, erreurs typées |
| 4 | Fonctionnalités métier | ✅ Terminé | 2 j | Filtres catégories + rayon 1/3/5 km, recherche manuelle, tri, fiche lieu, copie GPS, itinéraires |
| 5 | Finition UX, PWA & responsive | ✅ Terminé | 1,5 j | États chargement/vide/erreur/hors-ligne, accessibilité, Workbox tuiles, responsive, SEO |
| 6 | Tests & qualité | ✅ Terminé | 1 j | 100 tests Vitest (16 fichiers), 4 scénarios E2E Playwright, lint et build verts |
| 7 | Déploiement & documentation | ✅ Terminé (config) | 0,5–1 j | `vercel.json`, CI GitHub Actions, README, captures ; import Vercel à faire avec un compte |

Légende : ✅ Terminé · 🔄 En cours · ⏳ À faire (prochaine étape) · ⬜ À faire

> **Déploiement Vercel** : la configuration et la procédure sont livrées, mais le déploiement effectif nécessite un compte / token Vercel non disponible dans l'environnement de développement. Voir `frontend/README.md`, section « Déploiement Vercel ».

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
| 27/12/2026 | Phases 2–3 | Couche géo & services : `haversineKm`, `bboxAround`, formatage, presse-papiers, géolocalisation ; `OsmApiError`, cache `localStorage` TTL, requête Overpass QL `nwr` + parsing + endpoint de secours + timeout 25 s, client Nominatim avec file d'attente 1100 ms, `searchPlaces` (cache 24 h + filtre Haversine) et `geocodePlaces` (cache 7 j) | `frontend/src/lib/`, `frontend/src/services/`, `frontend/src/types/` | ✅ |
| 27/12/2026 | Phase 2 | Carte Leaflet plein écran : `MapContainer`, tuiles OSM, zoom, échelle, attribution, `MarkerClusterGroup` (marqueurs SVG colorés par catégorie), sélection sans recentrage inutile, marqueur utilisateur, recentrage `flyTo` sur jeton | `frontend/src/features/map/MapView.tsx`, `markerIcons.ts`, `frontend/src/index.css` | ✅ |
| 27/12/2026 | Phase 4 | Fonctionnalités métier : filtres catégories, rayon 1/3/5 km, sélecteur Lomé/Sotouboua, recherche Nominatim sur soumission, tri Haversine, liste synchronisée avec la carte, fiche lieu (copie GPS, itinéraires Google Maps / OSM), toasts, panneau desktop / bottom sheet mobile | `frontend/src/features/explorer/MapExplorerPage.tsx`, `filters/`, `search/`, `places/`, `components/Toast.tsx` | ✅ |
| 27/12/2026 | Phase 5 | Finition : états chargement / vide / sans catégorie / erreur avec « Réessayer », bannière hors-ligne (`useOnlineStatus`), messages d'erreur dédiés Overpass et Nominatim, libellés ARIA, focus, PWA Workbox avec cache tuiles `CacheFirst` (500 entrées, 7 jours), métadonnées SEO/OG et `noscript` | `frontend/src/hooks/`, `frontend/src/features/`, `frontend/src/i18n/messages/`, `frontend/vite.config.ts`, `frontend/index.html` | ✅ |
| 27/12/2026 | Qualité | Recherche initiale différée d'une microtâche pour éviter le double appel Overpass sous React `StrictMode` en développement ; recentrage conditionnel d'un marqueur déjà visible ; alerte « carte déplacée » masquée pendant la consultation d'une fiche | `MapExplorerPage.tsx`, `MapView.tsx` | ✅ |
| 27/12/2026 | Phase 6 | Tests unitaires et composants ajoutés : géo, format, cache, Overpass, Nominatim, places, géolocalisation, `FiltersPanel`, `PlaceSearch`, `PlaceList`, `PlaceDetails`, `MapExplorerPage`, coque `App` — **16 fichiers, 100 tests verts** | `frontend/src/**/*.test.*` | ✅ |
| 27/12/2026 | Phase 6 | Tests E2E Playwright avec APIs mockées (tuiles, Overpass, Nominatim) : parcours complet + copie GPS + itinéraires, filtres/cache/rayon/recherche de quartier/changement de ville, géolocalisation + itinéraire, bottom sheet mobile + bascule FR → EN — **4 scénarios verts** | `frontend/playwright.config.ts`, `frontend/e2e/explorer.spec.ts` | ✅ |
| 27/12/2026 | Phase 6 | Vérifications : `npm test` ✅ 100 tests, `npm run test:e2e` ✅ 4 scénarios, `npm run lint` ✅ sans avertissement, `npm run build` ✅ (PWA Workbox, precache 18 entrées) | — | ✅ |
| 27/12/2026 | Phase 7 | Configuration de déploiement Vercel (framework Vite, sortie `dist`, réécriture SPA, en-tête `sw.js`) et workflow CI GitHub Actions (lint, tests, build, E2E) | `frontend/vercel.json`, `.github/workflows/ci-web.yml` | ✅ |
| 27/12/2026 | Phase 7 | Documentation complète : README racine et README frontend (fonctionnalités, structure, APIs/quotas, cache, tests, déploiement, limites connues) ; captures desktop et mobile dans `docs/captures/` | `README.md`, `frontend/README.md`, `docs/captures/` | ✅ |
| 27/12/2026 | Phase 7 | Commit de livraison des phases 2 à 7 sur `feat/web-mvp` | `81882d6` | ✅ |
| 27/12/2026 | Livraison | Journal mis à jour avec le hash de livraison, fusion `feat/web-mvp` → `main` et publication des deux branches | commit de suivi `docs` | ✅ |
| 27/12/2026 | Refonte | Refonte visuelle premium (skill `ui-ux-pro-max`, direction éditoriale suisse « papier & encre ») : tokens `@theme` (papier ivoire, encre forêt, terre cuite, catégories désaturées), polices auto-hébergées Newsreader + Manrope, icônes `lucide-react`, animations 200–300 ms respectant `prefers-reduced-motion` ; refonte de l'en-tête, du panneau, des filtres, de la recherche, des résultats, de la fiche lieu, des toasts, de `BrandMark` (sans dégradé), des marqueurs et clusters Leaflet | `frontend/src/`, `frontend/package.json`, `329b875` | ✅ |
| 27/12/2026 | Refonte | Défilement automatique du panneau vers la fiche à la sélection (et retour à la liste) ; libellé « Fiche du lieu » conservé pour l'accessibilité et les tests ; captures desktop/mobile régénérées avec de vraies tuiles OSM | `MapExplorerPage.tsx`, `PlaceDetails.tsx`, `docs/captures/` | ✅ |
| 27/12/2026 | Qualité | Vérifications refonte : `npm run lint` ✅, `npm run build` ✅ (PWA, 18 entrées pré-cachées), `npm test` ✅ 100 tests / 16 fichiers, `npm run test:e2e` ✅ 4 scénarios ; couleur de catégorie « Santé » du test unitaire alignée sur la nouvelle palette (`#a33b33`) | `frontend/src/lib/data.test.ts` | ✅ |

---

## 3. Décisions et points de repère

- **Langue** : français par défaut, anglais disponible via le sélecteur de l'en-tête ; choix mémorisé dans `localStorage` sous la clé `presdemoi.lang`.
- **Catégories retenues** : Santé (`#a33b33`), Banques & transfert (`#8a641e`), Carburant (`#365a73`), Alimentation (`#45663b`) — palette désaturée de la refonte. Catégorie Tech / Wi-Fi retirée du périmètre (ni filtre, ni requête Overpass).
- **Identité visuelle** : direction éditoriale suisse « papier & encre » — papier ivoire `#f4f0e6`/`#fbf9f4`, encre `#16251d`, forêt `#124636`, terre cuite `#a4512f` ; pas de néon, de dégradé, de bulle ni de chip. Titres en **Newsreader**, texte en **Manrope** (auto-hébergées via `@fontsource-variable`), icônes **Lucide** (`lucide-react`). Animations 200–300 ms neutralisées sous `prefers-reduced-motion`, y compris `flyTo`/`panTo` Leaflet.
- **Zones** : Lomé `6.1375, 1.2125` (par défaut, zoom 12), Sotouboua `8.5667, 0.9833` (zoom 14).
- **Rayons** : 1, 3 (défaut) et 5 km ; la bbox Overpass est un carré, le filtre final applique Haversine sur le rayon réel.
- **Overpass** : endpoints `overpass-api.de` puis secours `overpass.kumi.systems` ; timeout client 25 s ; bascule automatique sur erreur ; aucun appel sur simple déplacement de carte.
- **Cache** : `localStorage` préfixé `presdemoi.cache.` ; Overpass par clé `bbox (4 décimales) + catégories triées`, TTL 24 h ; Nominatim par clé `langue + requête normalisée`, TTL 7 jours (réponses non vides uniquement) ; erreurs jamais mises en cache.
- **Nominatim** : soumission manuelle uniquement, file d'attente sérialisée, intervalle minimum 1 100 ms, timeout 15 s.
- **PWA** : `vite-plugin-pwa` avec `registerType: 'autoUpdate'`, manifest FR, thème `#124636` (encre forêt), fond `#f4f0e6` ; cache tuiles Workbox `CacheFirst` (`osm-tiles`, 500 entrées max, 7 jours).
- **leaflet.markercluster v2.0.0** : ne fournit que `dist/MarkerCluster.Default.css` (pas de `MarkerCluster.css`) ; import du groupe via `MarkerClusterGroup` depuis la racine du paquet.
- **React StrictMode** : la recherche initiale est planifiée dans une microtâche annulable ; le premier effet (simulé puis nettoyé en développement) ne déclenche aucun appel réseau, un seul appel Overpass part au montage.
- **Interaction carte / liste** : sélectionner un lieu déjà visible ne déplace pas la carte ; un lieu hors vue est recentré. L'alerte « La carte a bougé » n'apparaît que dans la liste de résultats, pas sur une fiche.
- **Tests** : Vitest + Testing Library + jsdom ; `maxWorkers: 1` pour rester stable sur les machines chargées ; `e2e/**` exclu de Vitest. Playwright lance un serveur Vite dédié sur `127.0.0.1:4173` avec `--bypass-lock` pour cohabiter avec un serveur de développement sur 5173.
- **Déploiement** : Vercel avec **Root Directory = `frontend`** ; le déploiement réel reste à faire avec un compte Vercel.

---

## 4. Commandes utiles

```bash
# Frontend
cd frontend
npm run dev          # serveur de développement (http://localhost:5173)
npm run build        # typecheck + build production + PWA (dist/)
npm run preview      # prévisualiser le build
npm test             # tests Vitest (16 fichiers, 100 tests)
npm run test:e2e     # tests Playwright (4 scénarios, Chromium requis)
npm run lint         # oxlint
npm run typecheck    # tsc -b

# Premier lancement E2E
npx playwright install chromium

# Git
git status
git log --oneline --decorate -5
```

---

## 5. Prochaines actions

1. **Déployer sur Vercel** : importer le dépôt, définir Root Directory = `frontend`, vérifier l'URL publique et l'installation PWA sur mobile.
2. **Valider les données terrain** à Lomé et Sotouboua (POI importants, mobile money rarement cartographié dans OSM).
3. **Compléter les données OSM** si besoin (horaires, téléphones, adresses) pour enrichir les fiches.
4. **Application mobile Flutter** et backend Laravel : hors périmètre du plan web, à planifier séparément.
5. Optionnel : fournisseur de tuiles alternatif si l'audience dépasse un trafic raisonnable pour `tile.openstreetmap.org`.
