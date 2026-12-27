# presdemoi — Frontend web (React / TypeScript)

Portail web de l'**Annuaire & Carte de Services Locaux** : carte interactive Leaflet, recherche de services essentiels autour de **Lomé** et **Sotouboua** via les APIs ouvertes OpenStreetMap (Overpass + Nominatim), interface bilingue **français (défaut) / anglais**, PWA installable et consultable hors-ligne.

Stack : **React 19**, **TypeScript 7**, **Vite 8**, **Tailwind CSS 4**, **Leaflet 1.9** + **React-Leaflet 5** + `leaflet.markercluster`, **lucide-react**, **Newsreader** + **Manrope** (`@fontsource-variable`), **vite-plugin-pwa**, **Vitest 5** + **Testing Library**, **Playwright**.

## Aperçu

![Explorateur cartographique Presdemoi sur ordinateur](../docs/captures/desktop-fr.png)

| Mobile — fiche lieu | Mobile — carte |
| --- | --- |
| ![Fiche lieu sur mobile](../docs/captures/mobile-detail.png) | ![Carte et panneau mobile](../docs/captures/mobile-map.png) |

> Captures réalisées sur l'application avec des données de démonstration et de vraies tuiles OpenStreetMap.

## Direction visuelle

Refonte « éditorial suisse » : papier ivoire chaud, encre vert forêt, accent terre cuite et aplats sans dégradé ni néon. Filets fins, numérotation des sections (01 catégories, 02 résultats, fiche lieu), tuiles de filtres à cases cochées, résultats en lignes et bloc coordonnées contrasté. Les polices **Newsreader** (titres, serif) et **Manrope** (texte, sans) sont auto-hébergées via `@fontsource-variable` pour rester disponibles hors-ligne ; les icônes proviennent de **Lucide** (`lucide-react`).

- **Palette** : `paper-50/100/200`, `ink` `#16251d`, `muted` `#5f6b62`, `brand-600` `#1d5a44`, `clay-600` `#874026` (tokens Tailwind `@theme` dans `src/index.css`). Thème PWA et `theme-color` : `#124636`.
- **Catégories** (couleurs désaturées, lisibles sur papier) : Santé `#a33b33`, Banques & transfert `#8a641e`, Carburant `#365a73`, Alimentation `#45663b`.
- **Animations** : 200–300 ms (`motion-rise`, `motion-fade`, `motion-toast`, `motion-pop`, `sheet-in`, `pin-in`, point utilisateur pulsé) ; toutes neutralisées sous `prefers-reduced-motion: reduce`, y compris les vols `flyTo` / `panTo` de Leaflet.

## Fonctionnalités

- **Carte interactive plein écran** : Leaflet / React-Leaflet, tuiles OSM, zoom, échelle, attribution « © OpenStreetMap contributors ».
- **Clustering** : `leaflet.markercluster` regroupe les marqueurs au dézoom ; marqueurs colorés par catégorie ; survol d'une carte = marqueur mis en évidence ; clic = fiche lieu.
- **4 catégories** : Santé, Banques & transfert, Carburant, Alimentation — la catégorie **Tech / Wi-Fi a été retirée** du MVP (absente des filtres et des requêtes Overpass).
- **Filtres** : catégories multi-sélection (toutes actives par défaut) et rayon **1 / 3 / 5 km** (3 km par défaut).
- **Villes** : Lomé `6.1375, 1.2125` (zoom 12, par défaut) et Sotouboua `8.5667, 0.9833` (zoom 14), changement = recentrage + nouvelle recherche.
- **Recherche de quartier / rue** (Nominatim) : déclenchée **uniquement sur validation manuelle** (bouton ou Entrée), jamais à la frappe ; résultats cliquables qui recentrent la carte et relancent la recherche de POI.
- **Tri par distance** : formule de Haversine calculée localement, depuis la position de l'utilisateur ou le centre de recherche.
- **Fiche lieu** : nom, catégorie, distance, adresse / téléphone / horaires / site web si présents dans OSM, coordonnées GPS avec **copie en un clic**, liens d'itinéraire **Google Maps** et **OpenStreetMap**, lien vers l'objet OSM.
- **Géolocalisation** (bouton « Autour de moi » / bouton sur la carte) : états accordée, refusée, indisponible, délai dépassé, non prise en charge ; repli sur le centre de la carte.
- **Bilingue FR / EN** : français par défaut, sélecteur dans l'en-tête, préférence mémorisée dans `localStorage` (`presdemoi.lang`), `<html lang>` synchronisé. Les noms de lieux OSM restent dans leur langue d'origine.
- **États & accessibilité** : chargement, vide, aucune catégorie, erreur avec « Réessayer », toasts, bannière hors-ligne, lien d'évitement, labels ARIA, focus visibles, `aria-pressed` sur les filtres.
- **PWA** : manifest, icônes, Service Worker généré par Workbox, cache limité des tuiles OSM, coquille applicative disponible hors-ligne.
- **Responsive** : barre latérale de 440 px sur ordinateur, bottom sheet repliable sur mobile ; la fiche s'ouvre en tête du panneau (défilement automatique à la sélection, retour à la liste au retour).

## Démarrage

```bash
npm install
npm run dev        # http://localhost:5173
```

Premier lancement des tests E2E : `npx playwright install chromium`.

## Scripts

| Script | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement Vite |
| `npm run build` | Vérification TypeScript (`tsc -b`) + build de production (`dist/`) avec Service Worker PWA |
| `npm run preview` | Prévisualiser le build de production |
| `npm run typecheck` | Vérification TypeScript seule |
| `npm test` | Tests unitaires et de composants (Vitest + Testing Library + jsdom) |
| `npm run test:watch` | Tests Vitest en mode watch |
| `npm run test:e2e` | Tests Playwright (serveur Vite dédié sur `127.0.0.1:4173`, APIs OSM mockées) |
| `npm run lint` | Analyse statique (oxlint) |

## Structure

```
frontend/
  e2e/explorer.spec.ts         # Parcours E2E Playwright (API OSM mockées)
  public/                      # favicon, icônes PWA 192/512/maskable/apple
  src/
    App.tsx                    # En-tête + explorateur dans I18nProvider
    components/                # AppHeader, BrandMark, LanguageSwitcher, Toast, CategoryIcon (Lucide)
    features/
      explorer/MapExplorerPage.tsx  # État, orchestration des recherches, panneau / carte
      map/MapView.tsx               # Carte React-Leaflet, clustering, marqueurs
      map/markerIcons.ts            # Épingles SVG par catégorie, point utilisateur
      filters/FiltersPanel.tsx      # Catégories, rayon, ville, géolocalisation
      search/PlaceSearch.tsx        # Recherche Nominatim (soumission manuelle)
      places/PlaceList.tsx          # États + liste triée
      places/PlaceCard.tsx          # Carte de résultat
      places/PlaceDetails.tsx       # Fiche lieu, copie GPS, itinéraires
    hooks/useOnlineStatus.ts   # Écoute online / offline
    i18n/                      # fr (défaut) + en, I18nProvider, useI18n(), translate()
    lib/
      categories.ts            # Catégories + tags OSM
      zones.ts                 # Lomé, Sotouboua
      geo.ts                   # Haversine, bboxAround
      geolocation.ts           # Wrapper navigator.geolocation typé
      format.ts                # formatDistance, formatCoordinates
      clipboard.ts             # Copie presse-papiers avec repli
      search.ts                # Rayons 1/3/5 km
    services/
      overpass.ts              # Requête QL, appels + secours, timeout, parsing
      nominatim.ts             # Client avec file d'attente 1 req/s, parsing
      cache.ts                 # Cache localStorage avec TTL
      places.ts                # searchPlaces (bbox + cache + filtre Haversine), geocodePlaces
      errors.ts                # OsmApiError typée
    types/place.ts             # Place, PlaceWithDistance, GeocodeResult
    test/setup.ts              # jest-dom + cleanup
    index.css                  # Tailwind CSS 4 (@theme, polices auto-hébergées) + animations + styles Leaflet / marqueurs
  playwright.config.ts
  vite.config.ts               # React, Tailwind, PWA/Workbox, Vitest
  vercel.json                  # Config de déploiement Vercel
```

## APIs, cache et respect des quotas

| Ressource | Détail |
| --- | --- |
| **Tuiles OSM** | `https://tile.openstreetmap.org/{z}/{x}/{y}.png` ; attribution obligatoire affichée sur la carte et dans la fiche. Cache Workbox `CacheFirst` (`osm-tiles`) : **500 entrées max**, expiration **7 jours** ; aucun pré-téléchargement. |
| **Overpass** | `https://overpass-api.de/api/interpreter` puis secours `https://overpass.kumi.systems/api/interpreter`. Requête `[out:json][timeout:25]` avec `nwr[...]` par tag et par catégorie dans la bbox ; `POST` `data=...` ; timeout client 25 s ; `429/504` → erreur `rate-limit` ; bascule automatique sur le secours. **Aucun appel lors des déplacements de carte** : la recherche est lancée au chargement, au changement de filtre/ville, après recherche de lieu, après géolocalisation ou via « Rechercher dans cette zone ». |
| **Cache Overpass** | `localStorage`, préfixe `presdemoi.cache.`, clé `overpass:<catégories triées>:<bbox arrondie à 4 décimales>`, TTL **24 h**. Les résultats vides sont aussi mis en cache pour la même bbox. Les erreurs ne sont jamais mises en cache. Filtrage final par Haversine sur le rayon réel (la bbox est un carré). |
| **Nominatim** | `https://nominatim.openstreetmap.org/search?q=...&format=jsonv2&limit=5&addressdetails=0&accept-language=fr\|en` ; `GET` ; timeout client 15 s ; file d'attente sérialisée avec intervalle minimum de **1 100 ms** entre requêtes (`createNominatimClient`). Aucune autocomplétion : soumission manuelle uniquement. |
| **Cache Nominatim** | `localStorage`, clé `nominatim:<langue>:<requête normalisée>`, TTL **7 jours** ; seules les réponses non vides sont mises en cache. |

Catégories et tags OSM interrogés :

| Catégorie | Tags |
| --- | --- |
| Santé | `amenity=pharmacy`, `amenity=hospital`, `amenity=clinic` |
| Banques & transfert | `amenity=bank`, `amenity=atm`, `shop=mobile_money` |
| Carburant | `amenity=fuel` |
| Alimentation | `shop=supermarket`, `shop=convenience`, `shop=grocery` |

### PWA et hors-ligne

- `vite-plugin-pwa` (`registerType: 'autoUpdate'`) génère `sw.js` + Workbox au build ; la coquille (HTML/JS/CSS/icônes) est pré-cachée.
- Les tuiles OSM consultées sont mises en cache (CacheFirst) et les résultats Overpass/Nominatim restent dans `localStorage`.
- Un indicateur « En ligne / Hors ligne » et un message d'information s'affichent lorsque `navigator.onLine` passe à faux ; un bouton « Réessayer » permet de relancer la dernière recherche.
- En développement, la recherche initiale est différée d'une microtâche afin d'éviter un double appel Overpass sous React `StrictMode`.

## Tests et qualité

```bash
npm test             # 16 fichiers, 100 tests (Vitest)
npm run test:e2e     # 4 scénarios Playwright (Chromium)
npm run lint
npm run build
```

- **Unitaires** : Haversine et bbox, formatage distances/coordonnées, cache TTL/corruption/quota, construction et parsing Overpass, bascule d'endpoint, timeout/abandon, throttle Nominatim, cache et filtre rayon de `searchPlaces`, géolocalisation, parité des dictionnaires FR/EN.
- **Composants** : `FiltersPanel`, `PlaceSearch`, `PlaceList`, `PlaceDetails`, `MapExplorerPage` (avec `MapView` et services mockés), `App` (bascule FR/EN et persistance).
- **E2E Playwright** (`e2e/explorer.spec.ts`) : toutes les requêtes tuiles/Overpass/Nominatim sont interceptées et mockées ; scénarios desktop (parcours complet + copie GPS + itinéraires ; filtres, cache, rayon, recherche de quartier et changement de ville ; géolocalisation + itinéraire) et mobile (bottom sheet, fiche, bascule FR → EN).
- **CI** : GitHub Actions (`.github/workflows/ci-web.yml`) — lint, tests, build et E2E sur `ubuntu-latest`.

## Déploiement Vercel

Le fichier [`vercel.json`](./vercel.json) prépare le déploiement :

- framework Vite, build `npm run build`, sortie `dist` ;
- réécriture SPA `/(.*)` → `/index.html` ;
- en-tête `Cache-Control: public, max-age=0, must-revalidate` sur `/sw.js`.

Marche à suivre (import manuel, sans partage de secret) :

1. Pousser le dépôt sur GitHub (branche `main` à jour).
2. Sur [vercel.com/new](https://vercel.com/new), importer le dépôt `presdemoi`.
3. Définir **Root Directory** = `frontend` (laisser Vercel lire `frontend/vercel.json`).
4. Cliquer sur **Deploy** : l'URL publique par défaut sera `https://<projet>.vercel.app` (par exemple `https://presdemoi.vercel.app`).

> ⚠️ Le déploiement effectif sur Vercel n'a pas été exécuté dans cet environnement : aucun compte ni token Vercel n'était disponible. La configuration et la procédure sont prêtes ; l'import reste à faire avec votre compte.

## Limites connues

- `shop=mobile_money` est rarement renseigné dans OpenStreetMap : la catégorie « Banques & transfert » repose surtout sur `amenity=bank` et `amenity=atm`.
- Les fiches ne montrent que les informations présentes dans OSM (adresse, téléphone, horaires, site web) ; beaucoup de lieux n'ont pas de coordonnées ou de détails complémentaires.
- Les données proviennent d'APIs publiques tierces : en cas de lenteur ou d'indisponibilité d'Overpass, un message clair et un bouton « Réessayer » sont affichés.
- Pas de backend, de comptes utilisateurs ni de contributions communautaires (hors périmètre du plan web).
- Pour une audience élevée, prévoir un fournisseur de tuiles alternatif conformément aux bonnes pratiques OSM.
- Application mobile Flutter et backend Laravel : hors périmètre de ce plan.

## Documentation projet

- Plan web React : [`../docs/suivi/PLAN_WEB_REACT.md`](../docs/suivi/PLAN_WEB_REACT.md)
- Suivi des actions et décisions : [`../docs/suivi/SUIVI_PROJET.md`](../docs/suivi/SUIVI_PROJET.md)
- README racine : [`../README.md`](../README.md)
