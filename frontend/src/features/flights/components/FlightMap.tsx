import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '../styles/map.css';
import type { AirportInfo, Flight, FlightRoute, LatLon, RouteSide, Theme } from '../../../types';
import { Formatters } from '../../../shared/utils/formatters';

const TILES: Record<Theme, string> = {
  dark: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  light: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
};

interface Props {
  flights: Flight[];
  selectedFlight: Flight | null;
  onSelectFlight: (flight: Flight | null) => void;
  loading: boolean;
  theme: Theme;
  trail?: LatLon[]; // rastro do voo selecionado
  route?: FlightRoute | null; // rota com departureInfo / arrivalInfo
}

interface AirportPoint {
  lat: number;
  lon: number;
  name?: string;
  city: string;
}

// usa o banco local de aeroportos; se não houver, cai nas coordenadas da rota
function airportPoint(info: AirportInfo | null | undefined, side: RouteSide | undefined): AirportPoint | null {
  if (info) return { lat: info.lat, lon: info.lon, name: info.name, city: info.city };
  if (side?.lat != null && side.lon != null) {
    return { lat: side.lat, lon: side.lon, name: side.airport ?? undefined, city: side.city ?? '' };
  }
  return null;
}

// ícone SVG de avião rotacionado
function createPlaneIcon(trueTrack = 0, isSelected = false) {
  const size = isSelected ? 26 : 20;
  const color = '#00ff8c';
  const glow = isSelected ? 'filter: drop-shadow(0 0 6px rgba(18, 238, 128, 0.8));' : '';

  return L.divIcon({
    html: `
      <div style="
        width:${size}px; height:${size}px;
        display:flex; align-items:center; justify-content:center;
        transform:rotate(${trueTrack}deg);
        ${glow}
      ">
        <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}">
          <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
        </svg>
      </div>`,
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function createAirportIcon(iata: string, type: 'departure' | 'arrival') {
  const color = type === 'departure' ? '#4ade80' : '#f87171';
  return L.divIcon({
    html: `
      <div style="
        background:var(--color-surface,#111);
        border:2px solid ${color};
        border-radius:6px;
        padding:2px 6px;
        font-family:monospace;
        font-size:11px;
        font-weight:700;
        color:${color};
        white-space:nowrap;
        box-shadow:0 2px 8px rgba(0,0,0,0.4);
      ">${iata}</div>`,
    className: '',
    iconAnchor: [0, 0],
  });
}

export function FlightMap({
  flights,
  selectedFlight,
  onSelectFlight,
  loading,
  theme,
  trail = [],
  route = null,
}: Props) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersRef = useRef<Record<string, L.Marker>>({});
  const selectedRef = useRef<string | null>(null);
  const trailPolyRef = useRef<L.Polyline | null>(null);
  const airportLayerRef = useRef<L.LayerGroup | null>(null);

  // inicializa o mapa (América do Sul)
  useEffect(() => {
    if (mapInstanceRef.current || !mapContainerRef.current) return;

    mapInstanceRef.current = L.map(mapContainerRef.current, {
      center: [10, -40],
      zoom: 4,
      zoomControl: true,
      attributionControl: true,
    });

    tileLayerRef.current = L.tileLayer(TILES.light, {
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | Dados: OpenSky Network',
      maxZoom: 19,
    }).addTo(mapInstanceRef.current);

    airportLayerRef.current = L.layerGroup().addTo(mapInstanceRef.current);

    return () => {
      mapInstanceRef.current?.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      airportLayerRef.current = null;
    };
  }, []);

  // troca o tile ao mudar o tema
  useEffect(() => {
    tileLayerRef.current?.setUrl(TILES[theme]);
  }, [theme]);

  // atualiza marcadores de voos
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !flights.length) return;

    const markers = markersRef.current;
    const activeIds = new Set(flights.map((f) => f.icao24));
    const curSelId = selectedRef.current;

    flights.forEach((flight) => {
      const { icao24, latitude, longitude, trueTrack, callsign, velocity, baroAltitude } = flight;
      if (!latitude || !longitude) return;

      const icon = createPlaneIcon(trueTrack || 0, icao24 === curSelId);

      if (markers[icao24]) {
        markers[icao24].setLatLng([latitude, longitude]);
        markers[icao24].setIcon(icon);
      } else {
        const popup = `
          <div class="map-popup">
            <div class="map-popup__callsign">${callsign || icao24.toUpperCase()}</div>
            <div class="map-popup__row"><span>Vel.</span><span>${Formatters.formatSpeed(velocity)}</span></div>
            <div class="map-popup__row"><span>Alt.</span><span>${Formatters.formatAltitude(baroAltitude)}</span></div>
            <button class="map-popup__btn" id="popup-btn-${icao24}">Ver detalhes</button>
          </div>`;

        const marker = L.marker([latitude, longitude], { icon })
          .addTo(map)
          .bindPopup(popup, { closeButton: false, maxWidth: 240 });

        marker.on('popupopen', () => {
          document.getElementById(`popup-btn-${icao24}`)?.addEventListener('click', () => {
            onSelectFlight(flight);
            marker.closePopup();
          });
        });

        marker.on('click', () => onSelectFlight(flight));
        markers[icao24] = marker;
      }
    });

    // remove marcadores de voos que saíram da área
    Object.keys(markers).forEach((id) => {
      if (!activeIds.has(id)) {
        map.removeLayer(markers[id]);
        delete markers[id];
      }
    });
  }, [flights]);

  // destaca o voo selecionado e centraliza o mapa
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const markers = markersRef.current;
    const prevId = selectedRef.current;

    if (prevId && markers[prevId]) {
      const prev = flights.find((f) => f.icao24 === prevId);
      if (prev) markers[prevId].setIcon(createPlaneIcon(prev.trueTrack || 0, false));
    }

    if (!selectedFlight) {
      selectedRef.current = null;
      return;
    }

    const { icao24, latitude, longitude, trueTrack } = selectedFlight;
    selectedRef.current = icao24;

    if (markers[icao24]) {
      markers[icao24].setIcon(createPlaneIcon(trueTrack || 0, true));
    }

    if (latitude && longitude) {
      map.flyTo([latitude, longitude], 7, { duration: 1.2 });
    }
  }, [selectedFlight]);

  // desenha o rastro do voo selecionado
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (trailPolyRef.current) {
      map.removeLayer(trailPolyRef.current);
      trailPolyRef.current = null;
    }

    if (trail.length < 2) return;

    trailPolyRef.current = L.polyline(trail, {
      color: '#ffffff',
      weight: 2,
      opacity: 0.7,
      dashArray: '6 4',
      lineCap: 'round',
    }).addTo(map);
  }, [trail]);

  // marcadores de aeroporto de origem/destino
  useEffect(() => {
    const layer = airportLayerRef.current;
    if (!layer) return;

    layer.clearLayers();
    if (!route) return;

    const { departureInfo, arrivalInfo, departure, arrival } = route;
    const sel = selectedFlight;
    const hasPos = sel?.latitude != null && sel?.longitude != null;

    const dep = airportPoint(departureInfo, departure);
    if (dep) {
      const iata = departure?.iata || departureInfo?.iata || '???';
      L.marker([dep.lat, dep.lon], { icon: createAirportIcon(iata, 'departure') })
        .addTo(layer)
        .bindTooltip(`🛫 Partida: ${departure?.airport || dep.name || iata}<br>${dep.city}`, {
          permanent: false,
          direction: 'top',
        });

      if (hasPos) {
        L.polyline([[dep.lat, dep.lon], [sel!.latitude!, sel!.longitude!]], {
          color: '#4ade80', weight: 1.5, opacity: 0.4, dashArray: '4 6',
        }).addTo(layer);
      }
    }

    const arr = airportPoint(arrivalInfo, arrival);
    if (arr) {
      const iata = arrival?.iata || arrivalInfo?.iata || '???';
      L.marker([arr.lat, arr.lon], { icon: createAirportIcon(iata, 'arrival') })
        .addTo(layer)
        .bindTooltip(`🛬 Destino: ${arrival?.airport || arr.name || iata}<br>${arr.city}`, {
          permanent: false,
          direction: 'top',
        });

      if (hasPos) {
        L.polyline([[sel!.latitude!, sel!.longitude!], [arr.lat, arr.lon]], {
          color: '#f87171', weight: 1.5, opacity: 0.4, dashArray: '4 6',
        }).addTo(layer);
      }
    }
  }, [route, selectedFlight?.latitude, selectedFlight?.longitude]);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <div ref={mapContainerRef} id="flight-map" />

      {loading && (
        <div className="map-loading-overlay">
          <div className="spinner" />
          <span>Atualizando voos…</span>
        </div>
      )}
    </div>
  );
}