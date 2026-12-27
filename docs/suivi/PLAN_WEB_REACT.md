# Plan de réalisation — Annuaire & Carte de Services Locaux (Web React)

> Version : 1.0 — Date : décembre 2026
> Périmètre : client web React / TypeScript. Le mobile Flutter et le backend Laravel sont hors périmètre de ce plan.
> Document source : `Document_Technique_Annuaire_Services_Locaux.docx` (V1.0)

---

## 1. Décisions retenues (valeurs par défaut validées)

| Sujet | Décision |
| --- | --- |
| Zone par défaut | **Lomé** au chargement, **Sotouboua** disponible dans un sélecteur de ville |
| Langue de l'interface | **Français par défaut**, **anglais** disponible via un sélecteur de langue (préférence mémorisée) |
| Stack | React 19, TypeScript 7, Vite 8, Tailwind CSS 4, Leaflet + React-Leaflet, `leaflet.markercluster`, `vite-plugin-pwa` |
| API | 100 % frontend, appels directs Overpass + Nominatim + tuiles OSM (aucun backend) |
| Design | Thème clair moderne, accent inspiré des couleurs du Togo ; logo/favicon/icônes simples générés |
| Hébergement | **Vercel** (URL par défaut `presdemoi.vercel.app`) |
| Git | Branche `feat/web-mvp`, puis PR / merge sur `main` |
| PWA | Simple : manifest, icônes, Service Worker (shell + offline basique) |
| Tests | Vitest + Testing Library + Playwright (E2E avec API mockées) |

### Mapping des catégories (MVP)

| Catégorie UI | Tags OSM interrogés (nwr) |
| --- | --- |
| Santé | `amenity=pharmacy`, `amenity=hospital`, `amenity=clinic` |
| Banques / Transfert | `amenity=bank`, `amenity=atm`, `shop=mobile_money` |
| Carburant | `amenity=fuel` |
| Alimentation | `shop=supermarket`, `shop=convenience`, `shop=grocery` |

> `shop=mobile_money` est rare dans OSM ; à garder comme filtre optionnel et à documenter comme limite connue.
> La catégorie **Tech / Wi-Fi** a été retirée du périmètre MVP (non incluse dans les filtres ni dans les requêtes Overpass).

### Zones pilotes (valeurs de départ, à ajuster si besoin)

- **Lomé** : centre ≈ `6.1375, 1.2125` — zone de recherche par défaut (rayon 5 km autour de l'utilisateur ou du centre-ville)
- **Sotouboua** : centre ≈ `8.5667, 0.9833`

---

## 2. Analyse du document source

Le document décrit un annuaire géolocalisé de services essentiels pour Lomé et Sotouboua, décliné en client web React et client mobile Flutter offline-first.

**Exigences web retenues**
- Carte plein écran Leaflet avec regroupement automatique des marqueurs (clustering).
- Filtres multicritères : catégories + rayon de recherche (1 km, 3 km, 5 km).
- Recherche de quartier / rue via Nominatim, **déclenchée uniquement sur validation manuelle** (bouton ou touche Entrée).
- Tri par distance réelle via **formule de Haversine** calculée localement (aucun appel API pour le tri).
- Fiche lieu : nom, catégorie, distance à vol d'oiseau, copie des coordonnées GPS, lien d'itinéraire (Google Maps / OSM).
- PWA légère et stratégie de cache respectant les quotas des APIs publiques OpenStreetMap.

**Règles & quotas à respecter**
- **Tuiles OSM** : pas de téléchargement massif ; cache limité aux tuiles consultées ; attribution obligatoire.
- **Overpass API** : jamais d'appel à chaque mouvement de carte ; requêtes par bbox + catégories ; cache par zone/catégorie.
- **Nominatim API** : maximum 1 requête/seconde ; pas d'autocomplétion en direct ; cache des recherches.

**Points de vigilance techniques**
- **CORS** : Overpass et Nominatim sont appelables depuis le navigateur, sans clé API.
- **Overpass** : endpoint principal `overpass-api.de` + endpoint de secours (`overpass.kumi.systems`), timeout 25 s, messages d'erreur clairs, bouton « Réessayer ».
- **Nominatim** : file d'attente / throttle (1 req/s), anti-rebond, soumission explicite uniquement.
- **Tuiles OSM** : usage acceptable pour un trafic raisonnable ; prévoir à terme un fournisseur de tuiles alternatif si forte audience.
- **React StrictMode** : éviter les doubles appels réseau en développement.
- **Versions** : React 19 / Vite 8 / TS 7 (plus récents que le document, compatibles avec l'architecture demandée).
- **Attribution** : « © OpenStreetMap contributors » visible sur la carte et dans la fiche lieu.

---

## 3. Architecture cible du frontend

```
frontend/src/
  app/              # App, providers, routing, i18n provider
  components/       # UI réutilisable (Button, Panel, Sheet, Toast…)
  features/
    map/            # MapView, markers, clustering, contrôles carte
    search/         # SearchBar (validation manuelle), résultats
    filters/        # FiltersPanel (catégories + rayon + ville)
    places/         # PlaceCard, PlaceList, copie GPS, itinéraires
  services/
    overpass.ts     # génération requête QL, appel, parsing, fallback
    nominatim.ts    # géocodage / géocodage inversé, throttle 1 req/s
    cache.ts        # cache résultats Overpass & recherches (TTL)
  hooks/            # useGeolocation, usePlaces, useOnlineStatus…
  lib/
    haversine.ts    # distance à vol d'oiseau
    categories.ts   # catégories + mapping OSM
    zones.ts        # zones pilotes (Lomé, Sotouboua)
    format.ts       # formatage distance, coordonnées, horaires
  i18n/
    fr.ts           # traductions françaises (langue par défaut)
    en.ts           # traductions anglaises
    index.ts        # provider, hook useI18n(), détection/préférence
  types/            # Place, Category, SearchResult, ApiError…
  data/             # données statiques (villes, catégories)
```

**Principes**
- SPA Vite (pas de SSR).
- Couche `services/` isolée : si un backend Laravel est ajouté plus tard, seule cette couche change.
- **i18n** : dictionnaires TypeScript légers `fr` / `en` (pas de dépendance lourde), langue par défaut `fr`, choix mémorisé dans `localStorage` (`presdemoi.lang`), attribut `<html lang>` mis à jour, sélecteur FR/EN dans l'en-tête. Les libellés des catégories, messages d'erreur, états et fiches sont traduits ; les noms de lieux et données OSM restent dans leur langue d'origine.
- **TypeScript strict**, composants fonctionnels + hooks, Tailwind pour tout le style.

---

## 4. Phases de réalisation

### Phase 0 — Cadrage & validation (0,5 j)
- Validation du présent plan (décisions par défaut ci-dessus).
- Vérification de la disponibilité des POI à Lomé et Sotouboua via quelques requêtes Overpass manuelles.
- **Livrable** : plan validé + éventuels ajustements de mapping.
- **Critère** : décisions et mapping confirmés.

### Phase 1 — Fondations techniques & i18n (1 j)
- Installer et configurer : Tailwind CSS 4, React-Leaflet, Leaflet, `leaflet.markercluster`, `vite-plugin-pwa`, Vitest, Testing Library, Playwright.
- Nettoyer le template Vite, créer l'arborescence cible, mettre en place les tokens de design.
- Mettre en place l'i18n `fr` (défaut) / `en` avec sélecteur de langue et persistance.
- `index.html` : `lang="fr"`, titre, métadonnées, favicon.
- **Critères** : `npm run dev` affiche un écran de base stylé et traduit ; `npm run build`, `npm run lint` et `npm test` passent.

### Phase 2 — Carte interactive (1,5 j)
- Carte plein écran Leaflet, fond de tuiles OSM, attribution, contrôles zoom, échelle.
- Géolocalisation navigateur (`navigator.geolocation`) : états accordée / refusée / indisponible, fallback sur la ville par défaut.
- Clustering des marqueurs, marqueurs par catégorie (couleur/icône), popups, sélection d'un lieu.
- Sélecteur de ville (Lomé / Sotouboua) et recentrage.
- Adaptation mobile : panneau / bottom sheet.
- **Critères** : carte fluide, marqueurs regroupés au dézoom, géoloc gérée sans erreur, bascule de ville fonctionnelle.

### Phase 3 — Couche services OSM & cache (2 j)
- `services/overpass.ts` : génération de la requête QL (`nwr`) par catégories + bbox, appel avec timeout, parsing, normalisation en `Place`, endpoint de secours, gestion d'erreurs typées.
- `services/nominatim.ts` : recherche de lieu, file d'attente limitée à 1 req/s, géocodage inversé optionnel.
- `services/cache.ts` : cache des résultats Overpass par clé `bbox + catégories` avec TTL (ex. 24 h) et des recherches Nominatim ; persistance `localStorage`/IndexedDB.
- `lib/haversine.ts`, `lib/categories.ts`, `lib/zones.ts`, types partagés.
- **Critères** : données réelles de Lomé et Sotouboua récupérées et normalisées ; tests unitaires parsing + Haversine + cache verts ; aucun appel réseau au simple déplacement de carte.

### Phase 4 — Fonctionnalités métier (2 j)
- Filtres catégories (multi-sélection) et rayon 1 / 3 / 5 km.
- Déclenchement de la recherche : bouton « Rechercher dans cette zone » et/ou après déplacement significatif (anti-rebond), jamais à chaque mouvement.
- Tri automatique par distance Haversine depuis la position utilisateur (ou le centre de la carte / la ville par défaut).
- Recherche quartier / rue via Nominatim : soumission manuelle uniquement (bouton ou Entrée), recentrage + affichage des POI alentour.
- Liste de résultats synchronisée avec la carte (survol ↔ marqueur, sélection ↔ fiche).
- Fiche lieu : nom, catégorie, adresse / horaires / téléphone si présents dans OSM, distance, **copier les coordonnées GPS**, **itinéraire Google Maps / OSM**.
- Traduction FR/EN de tous les libellés, catégories et messages.
- **Critères** : parcours complet « ouvrir → filtrer → rechercher un quartier → consulter une fiche → copier / itinéraire » en FR et en EN.

### Phase 5 — Finition UX, PWA & responsive (1,5 j)
- États chargement / vide / erreur / hors-ligne, boutons « Réessayer », toasts.
- Design soigné mobile-first, accessibilité (navigation clavier, focus, contrastes, labels ARIA).
- PWA légère : manifest, icônes générées, Service Worker (shell applicatif), bannière « hors-ligne », cache raisonnable des tuiles visitées et des derniers résultats.
- SEO / métadonnées, favicon, page 404 si routing.
- **Critères** : Lighthouse correct, utilisable sur mobile, installable, dernières données consultables hors-ligne.

### Phase 6 — Tests & qualité (1 j)
- Tests unitaires : Haversine, parsing Overpass, mapping catégories, cache/TTL, throttle Nominatim, traductions (clés FR/EN complètes).
- Tests de composants : filtres, fiche lieu, recherche, sélecteur de langue.
- Test E2E Playwright du parcours principal avec APIs mockées (stabilité).
- Vérification du respect des quotas OSM (pas d'appels en rafale, cache effectif).
- **Critères** : `npm test` vert, `npm run build` OK, aucun appel réseau superflu.

### Phase 7 — Déploiement & documentation (0,5–1 j)
- Déploiement **Vercel** (build Vite, SPA fallback), URL publique.
- README complet : fonctionnalités, stack, lancement, APIs et respect des quotas, captures, limites connues, mentions FR/EN.
- Mise à jour du README racine.
- **Critères** : URL publique fonctionnelle, dépôt à jour, documentation claire.

**Estimation totale : ~9 à 11 jours-homme** pour un MVP web solide (hors mobile Flutter et backend).

---

## 5. Ce dont j'ai besoin

### Pour démarrer
- **Validation du plan** et des valeurs par défaut ci-dessus (zones, mapping des catégories, FR + EN, Vercel, branche `feat/web-mvp`).
- **Retour éventuel** sur les coordonnées des centres-villes de Lomé et Sotouboua et sur les quartiers prioritaires.
- **Confirmation Git** : je crée la branche `feat/web-mvp` et je pousse au fil des phases (ou commits par phase directement sur `main` si tu préfères).

### Pour finaliser
- **Logo / favicon / icônes PWA** si tu en as (sinon je génère un visuel simple aux couleurs du Togo).
- **Accès Vercel** : soit tu me donnes les moyens de déployer (token / CLI connectée), soit je prépare la configuration et tu fais l'import du dépôt sur Vercel (recommandé, sans partage de secret).
- **Domaine personnalisé** éventuel (sinon URL Vercel par défaut).
- **Mentions légales / textes** si tu en veux (sinon : attribution OSM obligatoire + mention des sources).
- **Validation terrain** des POI importants à Lomé / Sotouboua, si tu peux en fournir.

---

## 6. Hors périmètre de ce plan

- Application mobile Flutter (phase ultérieure, voir document source section 6, semaine 2–3).
- Backend Laravel 12 / MySQL / Redis (extension optionnelle).
- Contributions communautaires et modération.
- Comptes utilisateurs / authentification.

---

## 7. Risques & mitigations

| Risque | Impact | Mitigation |
| --- | --- | --- |
| Overpass lent ou indisponible | Recherche bloquée | Timeout, endpoint de secours, cache, bouton « Réessayer » |
| Données OSM incomplètes (mobile money, horaires) | Fiches pauvres | Afficher uniquement les champs présents, documenter la limite |
| Quotas tuiles / Nominatim | Blocage d'IP | Cache, throttle 1 req/s, aucun téléchargement massif, attribution |
| Bbox trop large → réponse Overpass énorme | Lenteur | Limiter la taille de la bbox, rayon max 5 km, requêtes par catégories sélectionnées |
| Bascule FR/EN incomplète | Incohérence UI | Dictionnaires typés + test de complétude des clés |
