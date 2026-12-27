import L from 'leaflet'
import { getCategory, type CategoryId } from '../../lib/categories'

function pinSvg(color: string, selected: boolean): string {
  const halo = selected
    ? '<circle cx="18" cy="16.5" r="9.8" fill="none" stroke="#fbf9f4" stroke-width="1.4" opacity="0.9" />'
    : '<circle cx="18" cy="16.5" r="9.8" fill="none" stroke="#fbf9f4" stroke-width="1" opacity="0.4" />'

  return [
    `<svg viewBox="0 0 36 44" width="100%" height="100%" aria-hidden="true" focusable="false">`,
    `<path d="M18 1.5C9.4 1.5 2.5 8.2 2.5 16.5c0 9.8 11.7 21.7 15 25.1.3.3.7.3 1 0 3.3-3.4 15-15.3 15-25.1C33.5 8.2 26.6 1.5 18 1.5Z" fill="${color}" stroke="#fbf9f4" stroke-width="1.8" />`,
    halo,
    `<circle cx="18" cy="16.5" r="4.4" fill="#fbf9f4" />`,
    `</svg>`,
  ].join('')
}

/** Marqueur coloré selon la catégorie ; légèrement agrandi lorsqu'il est sélectionné. */
export function createPlaceIcon(
  category: CategoryId,
  selected = false,
): L.DivIcon {
  const color = getCategory(category).color
  const height = selected ? 44 : 36
  const width = Math.round((height * 36) / 44)

  return L.divIcon({
    className: 'place-pin-wrapper',
    html: `<span class="place-pin${selected ? ' place-pin--selected' : ''}" style="--pin-color:${color}">${pinSvg(color, selected)}</span>`,
    iconSize: [width, height],
    iconAnchor: [width / 2, height],
  })
}

/** Point terre cuite représentant la position de l'utilisateur. */
export function createUserIcon(): L.DivIcon {
  return L.divIcon({
    className: 'user-location-wrapper',
    html: '<span class="user-location-dot" aria-hidden="true"></span>',
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  })
}
