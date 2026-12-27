# presdemoi

Projet composé de deux applications :

| Dossier | Technologie | Rôle | État |
| --- | --- | --- | --- |
| `frontend/` | React 19 + TypeScript + Vite 8 | **Annuaire & Carte de Services Locaux** (web) | ✅ MVP web terminé (phases 0 à 7) |
| `mobile/` | Flutter (Dart) | Application mobile (Android, iOS, Web) | Squelette initial — hors périmètre du plan web |

Le client web est une application **100 % frontend** : carte interactive Leaflet, recherche de services essentiels autour de Lomé et Sotouboua via les APIs ouvertes OpenStreetMap (**Overpass** et **Nominatim**), interface bilingue **français (défaut) / anglais**, PWA installable et consultable hors-ligne.

## Aperçu

![Explorateur cartographique Presdemoi sur ordinateur](docs/captures/desktop-fr.png)

| Mobile — fiche lieu | Mobile — carte |
| --- | --- |
| ![Fiche lieu sur mobile](docs/captures/mobile-detail.png) | ![Carte et panneau mobile](docs/captures/mobile-map.png) |

## Démarrage rapide — Frontend web

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

| Commande (dans `frontend/`) | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement Vite |
| `npm run build` | Vérification TypeScript + build de production (`dist/`) avec Service Worker PWA |
| `npm run preview` | Prévisualisation du build de production |
| `npm test` | Tests unitaires et de composants (Vitest + Testing Library) |
| `npm run test:e2e` | Tests de bout en bout (Playwright, APIs OSM mockées) |
| `npm run lint` | Analyse statique (oxlint) |

Pour le premier lancement des tests E2E : `npx playwright install chromium`.

## Fonctionnalités du MVP web

- **Carte plein écran** Leaflet (React-Leaflet), tuiles OpenStreetMap, zoom, échelle et attribution OSM visible.
- **Clustering** des marqueurs (`leaflet.markercluster`) avec marqueurs colorés par catégorie ; la fiche s'ouvre au clic sur un marqueur ou une carte de résultat.
- **Catégories** : Santé, Banques & transfert, Carburant, Alimentation. La catégorie *Tech / Wi-Fi* a été retirée du périmètre.
- **Filtres** multicritères (catégories activables/désactivables) et rayon **1 / 3 / 5 km** (3 km par défaut).
- **Villes pilotes** : Lomé (par défaut) et Sotouboua, avec recentrage de la carte et nouvelle recherche.
- **Recherche de quartier / rue** via Nominatim, déclenchée **uniquement à la validation manuelle** (bouton ou touche Entrée), avec file d'attente limitée à **1 requête/seconde**.
- **Tri par distance réelle** (formule de Haversine calculée localement), depuis la position de l'utilisateur ou le centre de recherche.
- **Fiche lieu** : nom, catégorie, distance, adresse, téléphone, horaires et site web lorsqu'ils sont renseignés dans OSM ; **copie des coordonnées GPS** ; liens d'itinéraire **Google Maps** et **OpenStreetMap**.
- **Géolocalisation** navigateur avec états clairs (succès, refus, position indisponible, délai dépassé, non pris en charge) et repli sur le centre de la carte.
- **Bilingue FR / EN** : français par défaut, choix mémorisé (`localStorage`, clé `presdemoi.lang`), attribut `<html lang>` mis à jour.
- **PWA & hors-ligne** : manifest, icônes, Service Worker (shell applicatif), cache limité des tuiles visitées et des résultats, bannière hors-ligne.
- **États complets** : chargement, vide, sans catégorie, erreur avec bouton « Réessayer », toasts de confirmation.
- **Responsive** : barre latérale sur ordinateur, bottom sheet repliable sur mobile.
- **Identité visuelle premium** (style éditorial suisse) : palette papier ivoire / encre forêt / accent terre cuite, typographies **Newsreader** et **Manrope** auto-hébergées, icônes vectorielles **Lucide**, animations sobres 200–300 ms respectant `prefers-reduced-motion`.

## Respect des APIs publiques OpenStreetMap

| API | Usage | Quotas / bonnes pratiques |
| --- | --- | --- |
| Tuiles OSM (`tile.openstreetmap.org`) | Fond de carte uniquement | Attribution « © OpenStreetMap contributors » ; cache Service Worker limité à 500 tuiles / 7 jours ; aucun téléchargement massif |
| Overpass (`overpass-api.de`, secours `overpass.kumi.systems`) | POI par catégories dans une bbox de rayon ≤ 5 km | Jamais d'appel à chaque déplacement de carte ; timeout 25 s ; endpoint de secours ; cache `localStorage` par bbox + catégories (TTL 24 h) |
| Nominatim (`nominatim.openstreetmap.org`) | Géocodage d'un quartier ou d'une rue | Soumission manuelle uniquement, aucune autocomplétion ; 1 requête/seconde minimum ; cache 7 jours (`localStorage` ou réponses vides non mises en cache) |

## Documentation

- Guide complet du frontend : [`frontend/README.md`](frontend/README.md)
- Plan de réalisation web React : [`docs/suivi/PLAN_WEB_REACT.md`](docs/suivi/PLAN_WEB_REACT.md)
- Journal d'avancement et décisions : [`docs/suivi/SUIVI_PROJET.md`](docs/suivi/SUIVI_PROJET.md)

## Mobile (Flutter)

Le projet Flutter s'appelle `presdemoi` (org `com.presdemoi`). Il reste au stade de squelette dans ce lot ; le plan livré ici porte sur le client web React.

```bash
cd mobile
flutter pub get        # déjà fait
flutter run            # lancer sur un appareil/émulateur connecté
flutter run -d chrome  # lancer dans le navigateur
flutter analyze        # analyse statique
flutter test           # tests
flutter build apk      # build Android
```

## Prérequis

- Node.js (testé avec Node 26) et npm
- Flutter SDK (testé avec 3.47.2 / Dart 3.13.2) pour l'application mobile
- Chromium pour les tests Playwright (`npx playwright install chromium`)

## Déploiement Vercel

La configuration est prête dans [`frontend/vercel.json`](frontend/vercel.json). Lors de l'import du dépôt sur Vercel, définir le **Root Directory** sur `frontend` (framework Vite, build `npm run build`, sortie `dist`, réécriture SPA vers `/index.html`). Le déploiement effectif nécessite un compte Vercel ou un token, non disponible dans cet environnement : voir la section « Déploiement » de [`frontend/README.md`](frontend/README.md).
