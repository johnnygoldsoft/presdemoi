import { useEffect, useMemo, useRef } from 'react'
import L from 'leaflet'
import { MarkerClusterGroup } from 'leaflet.markercluster'
import {
  MapContainer,
  Marker,
  ScaleControl,
  TileLayer,
  ZoomControl,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import type { LatLon } from '../../lib/geo'
import type { Place } from '../../types/place'
import { createPlaceIcon, createUserIcon } from './markerIcons'

export const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export interface MapTarget extends LatLon {
  zoom: number
  /** Incrémenté à chaque demande explicite de recentrage. */
  token: number
}

export interface MapViewProps {
  target: MapTarget
  places: readonly Place[]
  selectedPlaceId: string | null
  hoveredPlaceId?: string | null
  userPosition: LatLon | null
  onSelectPlace: (id: string) => void
  onMoveEnd: (center: LatLon) => void
}

function MapViewController({ target }: { target: MapTarget }) {
  const map = useMap()
  const tokenRef = useRef(target.token)

  useEffect(() => {
    if (tokenRef.current === target.token) return
    tokenRef.current = target.token
    const destination: [number, number] = [target.latitude, target.longitude]
    if (prefersReducedMotion()) {
      map.setView(destination, target.zoom, { animate: false })
      return
    }
    map.flyTo(destination, target.zoom, {
      duration: 0.7,
    })
  }, [map, target])

  return null
}

function MapEvents({ onMoveEnd }: { onMoveEnd: (center: LatLon) => void }) {
  const map = useMap()
  const handlerRef = useRef(onMoveEnd)

  useEffect(() => {
    handlerRef.current = onMoveEnd
  }, [onMoveEnd])

  useMapEvents({
    moveend() {
      const center = map.getCenter()
      handlerRef.current({ latitude: center.lat, longitude: center.lng })
    },
  })

  return null
}

interface PlacesLayerProps {
  places: readonly Place[]
  selectedPlaceId: string | null
  hoveredPlaceId: string | null
  onSelectPlace: (id: string) => void
}

function PlacesLayer({
  places,
  selectedPlaceId,
  hoveredPlaceId,
  onSelectPlace,
}: PlacesLayerProps) {
  const map = useMap()
  const clusterGroupRef = useRef<MarkerClusterGroup | null>(null)
  const markersRef = useRef<Map<string, L.Marker>>(new Map())
  const selectedIdRef = useRef(selectedPlaceId)
  const onSelectRef = useRef(onSelectPlace)

  useEffect(() => {
    selectedIdRef.current = selectedPlaceId
  }, [selectedPlaceId])

  useEffect(() => {
    onSelectRef.current = onSelectPlace
  }, [onSelectPlace])

  // Groupe de marqueurs avec clustering, attaché à la carte.
  useEffect(() => {
    const group = new MarkerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 50,
      spiderfyOnMaxZoom: true,
      chunkedLoading: false,
      animate: true,
    })
    map.addLayer(group as unknown as L.Layer)
    clusterGroupRef.current = group

    return () => {
      map.removeLayer(group as unknown as L.Layer)
      clusterGroupRef.current = null
      markersRef.current.clear()
    }
  }, [map])

  // Création des marqueurs à chaque nouveau jeu de résultats.
  useEffect(() => {
    const group = clusterGroupRef.current
    if (!group) return

    group.clearLayers()
    const nextMarkers = new Map<string, L.Marker>()
    const layers: L.Marker[] = []

    for (const place of places) {
      const marker = L.marker([place.latitude, place.longitude], {
        icon: createPlaceIcon(place.category, place.id === selectedIdRef.current),
        keyboard: true,
      })
      if (place.name) {
        marker.bindTooltip(place.name, { direction: 'top', offset: [0, -34] })
      }
      marker.on('click', () => onSelectRef.current(place.id))
      nextMarkers.set(place.id, marker)
      layers.push(marker)
    }

    if (layers.length > 0) group.addLayers(layers)
    markersRef.current = nextMarkers
  }, [places])

  // Mise en évidence des lieux survolés ou sélectionnés.
  const placesById = useMemo(
    () => new Map(places.map((place) => [place.id, place])),
    [places],
  )

  useEffect(() => {
    for (const [id, marker] of markersRef.current) {
      const place = placesById.get(id)
      if (!place) continue
      const active = id === selectedPlaceId || id === hoveredPlaceId
      marker.setIcon(createPlaceIcon(place.category, active))
    }
  }, [selectedPlaceId, hoveredPlaceId, placesById])

  // Affiche le lieu sélectionné (y compris s'il est dans un cluster) sans
  // déplacer la carte s'il est déjà visible dans la vue courante.
  useEffect(() => {
    if (!selectedPlaceId) return
    const group = clusterGroupRef.current
    const marker = markersRef.current.get(selectedPlaceId)
    if (!group || !marker) return

    group.zoomToShowLayer(marker, () => {
      const position = marker.getLatLng()
      if (!map.getBounds().contains(position)) {
        map.panTo(position, {
          animate: !prefersReducedMotion(),
          duration: 0.4,
        })
      }
    })
  }, [selectedPlaceId, placesById, map])

  return null
}

function UserMarker({ position }: { position: LatLon }) {
  const icon = useMemo(() => createUserIcon(), [])
  return (
    <Marker
      position={[position.latitude, position.longitude]}
      icon={icon}
      interactive={false}
      keyboard={false}
    />
  )
}

export function MapView({
  target,
  places,
  selectedPlaceId,
  hoveredPlaceId = null,
  userPosition,
  onSelectPlace,
  onMoveEnd,
}: MapViewProps) {
  return (
    <MapContainer
      center={[target.latitude, target.longitude]}
      zoom={target.zoom}
      minZoom={4}
      maxZoom={19}
      zoomControl={false}
      attributionControl={false}
      className="h-full w-full"
    >
      <TileLayer url={OSM_TILE_URL} maxZoom={19} />
      <ZoomControl position="topleft" />
      <ScaleControl position="bottomleft" imperial={false} />
      <MapViewController target={target} />
      <MapEvents onMoveEnd={onMoveEnd} />
      <PlacesLayer
        places={places}
        selectedPlaceId={selectedPlaceId}
        hoveredPlaceId={hoveredPlaceId}
        onSelectPlace={onSelectPlace}
      />
      {userPosition && <UserMarker position={userPosition} />}
    </MapContainer>
  )
}
