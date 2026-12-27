export const fr = {
  'brand.name': 'Presdemoi',
  'brand.tagline': 'Annuaire & carte de services locaux',

  'header.skipToContent': 'Aller au contenu',
  'header.language': 'Langue',
  'header.langFr': 'Français',
  'header.langEn': 'English',

  'home.badge': 'Togo · Lomé & Sotouboua',
  'home.titleLine1': 'Trouvez les services essentiels',
  'home.titleAccent': 'autour de vous.',
  'home.subtitle':
    "Pharmacies, banques et transfert d'argent, stations-service et commerces : repérez-les sur une carte, même avec une connexion limitée.",
  'home.ctaCategories': 'Explorer les catégories',
  'home.ctaZones': 'Voir les zones pilotes',
  'home.previewSoon': 'Carte interactive — bientôt',
  'home.previewLabel':
    'Aperçu de la carte de Lomé avec des points de services colorés par catégorie',
  'home.previewCaption':
    "Aperçu illustratif — la carte Leaflet sera intégrée à la prochaine étape.",
  'home.statsZonesValue': '2',
  'home.statsZonesLabel': 'zones pilotes',
  'home.statsCategoriesValue': '4',
  'home.statsCategoriesLabel': 'catégories de services',
  'home.statsOpenValue': '100 %',
  'home.statsOpenLabel': 'données ouvertes OpenStreetMap',
  'home.attributionNote': 'Données cartographiques © OpenStreetMap contributors',

  'categories.eyebrow': 'Catégories',
  'categories.title': 'Les services utiles, en un coup d’œil',
  'categories.subtitle':
    'Filtrez la carte par besoin. Chaque catégorie regroupe plusieurs tags OpenStreetMap.',
  'categories.health': 'Santé',
  'categories.health.description': 'Pharmacies, hôpitaux et cliniques.',
  'categories.banks': 'Banques & transfert',
  'categories.banks.description':
    'Banques, distributeurs et points de transfert mobile money.',
  'categories.fuel': 'Carburant',
  'categories.fuel.description': 'Stations-service et points de ravitaillement.',
  'categories.food': 'Alimentation',
  'categories.food.description': 'Supermarchés, supérettes et épiceries.',
  'categories.tagsLabel': 'Tags OSM',

  'zones.eyebrow': 'Zones pilotes',
  'zones.title': 'Deux villes pour commencer',
  'zones.subtitle':
    'Les recherches sont limitées à une emprise autour de la ville choisie pour préserver la rapidité et les quotas des API.',
  'zones.lome': 'Lomé',
  'zones.lome.description': 'Capitale économique et plus grande ville du Togo.',
  'zones.sotouboua': 'Sotouboua',
  'zones.sotouboua.description':
    'Ville de la région centrale, carrefour routier vers le nord.',
  'zones.defaultBadge': 'Par défaut',
  'zones.coordinates': 'Coordonnées du centre',

  'footer.rights': 'Presdemoi — projet open data.',
  'footer.sources':
    'Fond de carte OpenStreetMap · POI via Overpass API · Recherche via Nominatim',
  'footer.phase': 'MVP Web · Phase 1/7',
} as const

export type MessageKey = keyof typeof fr
export type Messages = Record<MessageKey, string>
