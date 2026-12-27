export const fr = {
  'brand.name': 'Presdemoi',
  'brand.tagline': 'Annuaire & carte de services locaux',

  'header.skipToContent': 'Aller au contenu',
  'header.language': 'Langue',
  'header.langFr': 'Français',
  'header.langEn': 'English',

  'panel.title': 'Explorer la carte',
  'panel.subtitle': 'Services essentiels autour de vous',
  'panel.showContent': 'Afficher les filtres et résultats',
  'panel.hideContent': 'Masquer les filtres et résultats',
  'panel.contentLabel': 'Filtres et résultats',

  'status.online': 'En ligne',
  'status.offline': 'Hors ligne',
  'status.offlineNotice':
    'Vous êtes hors ligne. Seuls les résultats déjà en cache peuvent être affichés.',

  'search.label': 'Rechercher un quartier ou une rue',
  'search.placeholder': 'Ex. : Bè, Lomé',
  'search.submit': 'Rechercher',
  'search.hint':
    'Recherche lancée uniquement à la validation (Entrée ou bouton).',
  'search.loading': 'Recherche du lieu…',
  'search.resultsLabel': 'Lieux trouvés',
  'search.noResults':
    'Aucun lieu trouvé. Précisez le quartier ou la ville.',
  'search.error': 'La recherche de lieu a échoué. Réessayez.',
  'search.errorTimeout':
    'Le service de recherche de lieu met trop de temps à répondre. Réessayez dans un instant.',
  'search.errorNetwork':
    'Connexion indisponible. Vérifiez votre réseau puis réessayez.',
  'search.errorRateLimit':
    'Le service de recherche de lieu est momentanément surchargé. Réessayez dans quelques secondes.',
  'search.clearQuery': 'Effacer la recherche',

  'filters.categories': 'Catégories',
  'filters.radius': 'Rayon de recherche',
  'filters.radiusValue': '{km} km',
  'filters.city': 'Ville',
  'filters.searchArea': 'Rechercher dans cette zone',
  'filters.searching': 'Recherche en cours…',
  'filters.areaMoved':
    'La carte a bougé : relancez la recherche pour explorer cette zone.',

  'geo.locate': 'Autour de moi',
  'geo.locating': 'Localisation…',
  'geo.denied':
    'Accès à votre position refusé. La recherche utilise le centre de la carte.',
  'geo.unavailable':
    'Position indisponible. La recherche utilise le centre de la carte.',
  'geo.timeout':
    'La localisation a expiré. La recherche utilise le centre de la carte.',
  'geo.unsupported':
    'La géolocalisation n’est pas disponible dans ce navigateur.',
  'geo.error': 'Impossible d’obtenir votre position.',
  'geo.userMarker': 'Votre position',

  'results.title': 'Résultats',
  'results.countOne': '{count} lieu',
  'results.countMany': '{count} lieux',
  'results.nearMe': 'Triés par distance depuis votre position.',
  'results.fromArea': 'Triés par distance depuis le centre de recherche.',
  'results.loading': 'Recherche des lieux à proximité…',
  'results.empty': 'Aucun lieu trouvé dans cette zone.',
  'results.emptyHint':
    'Essayez d’élargir le rayon ou de choisir d’autres catégories.',
  'results.noCategories':
    'Sélectionnez au moins une catégorie pour lancer la recherche.',
  'results.error': 'Impossible de récupérer les lieux pour le moment.',
  'results.errorTimeout':
    'Overpass met trop de temps à répondre. Réessayez dans un instant.',
  'results.errorNetwork':
    'Connexion indisponible. Vérifiez votre réseau puis réessayez.',
  'results.errorRateLimit':
    'Le service Overpass est momentanément surchargé. Réessayez dans quelques secondes.',
  'results.errorGeneric':
    'Une erreur est survenue lors de la récupération des lieux.',
  'results.retry': 'Réessayer',
  'results.fromCache': 'Résultats en cache',
  'results.listLabel': 'Liste des lieux',

  'place.back': 'Retour aux résultats',
  'place.detailsTitle': 'Fiche du lieu',
  'place.distance': 'Distance',
  'place.coordinates': 'Coordonnées GPS',
  'place.copy': 'Copier les coordonnées',
  'place.copied': 'Coordonnées copiées dans le presse-papiers.',
  'place.copyFailed': 'Impossible de copier les coordonnées.',
  'place.itinerary': 'Itinéraire',
  'place.googleMaps': 'Google Maps',
  'place.osm': 'OpenStreetMap',
  'place.hours': 'Horaires',
  'place.phone': 'Téléphone',
  'place.address': 'Adresse',
  'place.website': 'Site web',
  'place.unnamed': 'Lieu sans nom',
  'place.noDetails':
    'Aucune information complémentaire dans OpenStreetMap.',
  'place.viewOnOsm': 'Voir sur OpenStreetMap',

  'map.label': 'Carte interactive des services',
  'map.attribution': '© OpenStreetMap contributors',
  'map.locateLabel': 'Centrer la carte sur ma position',

  'categories.health': 'Santé',
  'categories.health.description': 'Pharmacies, hôpitaux et cliniques.',
  'categories.banks': 'Banques & transfert',
  'categories.banks.description':
    'Banques, distributeurs et points de transfert mobile money.',
  'categories.fuel': 'Carburant',
  'categories.fuel.description':
    'Stations-service et points de ravitaillement.',
  'categories.food': 'Alimentation',
  'categories.food.description': 'Supermarchés, supérettes et épiceries.',

  'zones.lome': 'Lomé',
  'zones.lome.description': 'Capitale économique et plus grande ville du Togo.',
  'zones.sotouboua': 'Sotouboua',
  'zones.sotouboua.description':
    'Ville de la région centrale, carrefour routier vers le nord.',

  'footer.sources':
    'Données : OpenStreetMap · Overpass API · Nominatim',
} as const

export type MessageKey = keyof typeof fr
export type Messages = Record<MessageKey, string>
