import type { Messages } from './fr'

export const en: Messages = {
  'brand.name': 'Presdemoi',
  'brand.tagline': 'Local services directory & map',

  'header.skipToContent': 'Skip to content',
  'header.language': 'Language',
  'header.langFr': 'Français',
  'header.langEn': 'English',

  'panel.title': 'Explore the map',
  'panel.subtitle': 'Essential services around you',
  'panel.showContent': 'Show filters and results',
  'panel.hideContent': 'Hide filters and results',
  'panel.contentLabel': 'Filters and results',

  'status.online': 'Online',
  'status.offline': 'Offline',
  'status.offlineNotice':
    'You are offline. Only results already in the cache can be displayed.',

  'search.label': 'Search for a neighbourhood or street',
  'search.placeholder': 'e.g. Bè, Lomé',
  'search.submit': 'Search',
  'search.hint': 'Search only runs on submit (Enter or button).',
  'search.loading': 'Searching for the place…',
  'search.resultsLabel': 'Matching places',
  'search.noResults': 'No place found. Try a more specific area or city.',
  'search.error': 'Place search failed. Please try again.',
  'search.errorTimeout':
    'The place search service is taking too long to respond. Please try again shortly.',
  'search.errorNetwork':
    'Connection unavailable. Check your network and try again.',
  'search.errorRateLimit':
    'The place search service is temporarily overloaded. Please try again in a few seconds.',
  'search.clearQuery': 'Clear search',

  'filters.categories': 'Categories',
  'filters.radius': 'Search radius',
  'filters.radiusValue': '{km} km',
  'filters.city': 'City',
  'filters.searchArea': 'Search this area',
  'filters.searching': 'Searching…',
  'filters.areaMoved':
    'The map has moved: search this area again to explore it.',

  'geo.locate': 'Around me',
  'geo.locating': 'Locating…',
  'geo.denied':
    'Location access denied. Searching around the map centre instead.',
  'geo.unavailable':
    'Position unavailable. Searching around the map centre instead.',
  'geo.timeout':
    'Location request timed out. Searching around the map centre instead.',
  'geo.unsupported': 'Geolocation is not available in this browser.',
  'geo.error': 'Unable to get your location.',
  'geo.userMarker': 'Your location',

  'results.title': 'Results',
  'results.countOne': '{count} place',
  'results.countMany': '{count} places',
  'results.nearMe': 'Sorted by distance from your location.',
  'results.fromArea': 'Sorted by distance from the search centre.',
  'results.loading': 'Searching for nearby places…',
  'results.empty': 'No places found in this area.',
  'results.emptyHint': 'Try a larger radius or select other categories.',
  'results.noCategories':
    'Select at least one category to start searching.',
  'results.error': 'Unable to fetch places right now.',
  'results.errorTimeout':
    'Overpass is taking too long to respond. Please try again shortly.',
  'results.errorNetwork':
    'Connection unavailable. Check your network and try again.',
  'results.errorRateLimit':
    'The Overpass service is temporarily overloaded. Please try again in a few seconds.',
  'results.errorGeneric': 'Something went wrong while fetching places.',
  'results.retry': 'Try again',
  'results.fromCache': 'Cached results',
  'results.listLabel': 'Places list',

  'place.back': 'Back to results',
  'place.detailsTitle': 'Place details',
  'place.distance': 'Distance',
  'place.coordinates': 'GPS coordinates',
  'place.copy': 'Copy coordinates',
  'place.copied': 'Coordinates copied to clipboard.',
  'place.copyFailed': 'Could not copy coordinates.',
  'place.itinerary': 'Directions',
  'place.googleMaps': 'Google Maps',
  'place.osm': 'OpenStreetMap',
  'place.hours': 'Opening hours',
  'place.phone': 'Phone',
  'place.address': 'Address',
  'place.website': 'Website',
  'place.unnamed': 'Unnamed place',
  'place.noDetails': 'No additional information in OpenStreetMap.',
  'place.viewOnOsm': 'View on OpenStreetMap',

  'map.label': 'Interactive services map',
  'map.attribution': '© OpenStreetMap contributors',
  'map.locateLabel': 'Centre the map on my location',

  'categories.health': 'Health',
  'categories.health.description': 'Pharmacies, hospitals and clinics.',
  'categories.banks': 'Banks & transfer',
  'categories.banks.description':
    'Banks, ATMs and mobile money transfer points.',
  'categories.fuel': 'Fuel',
  'categories.fuel.description': 'Fuel stations and refuelling points.',
  'categories.food': 'Groceries',
  'categories.food.description':
    'Supermarkets, convenience stores and grocery shops.',

  'zones.lome': 'Lomé',
  'zones.lome.description': 'Economic capital and largest city of Togo.',
  'zones.sotouboua': 'Sotouboua',
  'zones.sotouboua.description':
    'Town in the Central Region and road hub towards the north.',

  'footer.sources': 'Data: OpenStreetMap · Overpass API · Nominatim',
}
