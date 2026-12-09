import type { FlightRoute } from '../../../types';
import { apiOrNull } from '../../../shared/lib/api';
import { FlightAPI } from './flightAPI';

const routeCache = new Map<string, { data: FlightRoute | null; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000;

const keyOf = (callsign: string) => callsign.trim().toUpperCase();

// completa a rota com cidade/coordenadas do banco local de aeroportos
function enrich(route: FlightRoute): FlightRoute {
  const depInfo = FlightAPI.getAirportInfo(route.departure.icao);
  const arrInfo = FlightAPI.getAirportInfo(route.arrival.icao);

  if (depInfo) {
    route.departure.city = depInfo.city;
    route.departure.lat = depInfo.lat;
    route.departure.lon = depInfo.lon;
  }
  if (arrInfo) {
    route.arrival.city = arrInfo.city;
    route.arrival.lat = arrInfo.lat;
    route.arrival.lon = arrInfo.lon;
  }
  route.departureInfo = depInfo;
  route.arrivalInfo = arrInfo;
  return route;
}

async function getRouteByCallsign(callsign: string): Promise<FlightRoute | null> {
  if (!callsign || callsign === 'N/A') return null;
  const key = keyOf(callsign);

  const cached = routeCache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) return cached.data;

  try {
    const raw = await apiOrNull<FlightRoute>(`/api/routes/${encodeURIComponent(key)}`);
    const route = raw ? enrich(raw) : null;
    routeCache.set(key, { data: route, timestamp: Date.now() });
    return route;
  } catch (err) {
    console.warn('[routeAPI] Erro ao buscar rota:', err);
    return null;
  }
}

function getCachedRoute(callsign: string | null | undefined): FlightRoute | null {
  if (!callsign || callsign === 'N/A') return null;
  const cached = routeCache.get(keyOf(callsign));
  if (!cached || Date.now() - cached.timestamp >= CACHE_TTL) return null;
  return cached.data;
}

function clearCache() {
  routeCache.clear();
}

export const RouteAPI = { getCachedRoute, getRouteByCallsign, clearCache };