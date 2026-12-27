import L from 'leaflet'
import { getCategory, type CategoryId } from '../../lib/categories'

function pinSvg(color: string, selected: boolean): string {
  const ring = selected
    ? '<circle cx="17" cy="17" r="13" fill="none" stroke="#ffffff" stroke-width="2.5" />'
    : ''
  return [
    `<svg viewBox="0 0 34 42" width="100%" height="100%" aria-hidden="true" focusable="false">`,
    ring,
    `<path d="M17 0C7.6 0 0 7.6 0 17c0 12.7 17 25 17 25s17-12.3 17-25C34 7.6 26.4 0 17 0Z" fill="${color}" />`,
    `<circle cx="17" cy="17" r="6.5" fill="#ffffff" />`,
    `</svg>`,
  ].join('')
}

/** Marqueur coloré selon la catégorie ; légèrement agrandi lorsqu'il est sélectionné. */
export function createPlaceIcon(
  category: CategoryId,
  selected = false,
): L.DivIcon {
  const color = getCategory(category).color
  const height = selected ? 42 : 34
  const width = Math.round((height * 34) / 42)

  return L.divIcon({
    className: 'place-pin-wrapper',
    html: `<span class="place-pin${selected ? ' place-pin--selected' : ''}" style="--pin-color:${color}">${pinSvg(color, selected)}</span>`,
    iconSize: [width, height],
    iconAnchor: [width / 2, height],
  })
}

/** Point bleu représentant la position de l'utilisateur. */
export function createUserIcon(): L.DivIcon {
  return L.divIcon({
    className: 'user-location-wrapper',
    html: '<span class="user-location-dot" aria-hidden="true"></span>',
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  })
}
