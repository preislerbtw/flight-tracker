import type { Flight } from '../../types';
import { calculateDistance } from './distance';

type Num = number | null | undefined;

function msToKmh(ms: Num): number | null {
  if (ms == null) return null;
  return Math.round(ms * 3.6);
}

function metersToFeet(m: Num): number | null {
  if (m == null) return null;
  return Math.round(m * 3.28084);
}

function formatAltitude(meters: Num): string {
  if (meters == null || meters <= 0) return 'Solo';
  return `${Math.round(meters).toLocaleString('pt-BR')} m`;
}

function formatSpeed(ms: Num): string {
  if (ms == null) return '—';
  return `${msToKmh(ms)} km/h`;
}

function formatCoord(value: Num, type: 'lat' | 'lon'): string {
  if (value == null) return '—';
  const abs = Math.abs(value).toFixed(4);
  if (type === 'lat') return `${abs}° ${value >= 0 ? 'N' : 'S'}`;
  return `${abs}° ${value >= 0 ? 'L' : 'O'}`;
}

function degreesToCardinal(deg: Num): string {
  if (deg == null) return '—';
  const dirs = ['N','NNE','NE','ENE','L','ESE','SE','SSE','S','SSO','SO','OSO','O','ONO','NO','NNO'];
  return dirs[Math.round(deg / 22.5) % 16];
}

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  return Math.round(calculateDistance(lat1, lon1, lat2, lon2));
}

function estimateRemainingTime(distanceKm: Num, velocityMs: Num): string | null {
  if (!distanceKm || !velocityMs || velocityMs <= 0) return null;
  const speedKmh = msToKmh(velocityMs)!;
  const hours = distanceKm / speedKmh;
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return h === 0 ? `${m}min` : `${h}h ${m}min`;
}

function formatTimestamp(unix: Num): string {
  if (!unix) return '—';
  return new Date(unix * 1000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

interface FlightStatus {
  label: string;
  cls: 'unknown' | 'landed' | 'active' | 'warning';
}

function getFlightStatus(flight: Flight | null): FlightStatus {
  if (!flight) return { label: 'Desconhecido', cls: 'unknown' };
  if (flight.onGround) return { label: 'Em solo', cls: 'landed' };
  if (flight.velocity && flight.velocity > 0 && (flight.baroAltitude ?? 0) > 100) {
    return { label: 'Em voo', cls: 'active' };
  }
  return { label: 'Taxiando', cls: 'warning' };
}

function flightProgress(
  flightLat: Num, flightLon: Num,
  originLat: Num, originLon: Num,
  destLat: Num, destLon: Num,
): number | null {
  if (!originLat || !destLat || !flightLat) return null;
  if (originLon == null || destLon == null || flightLon == null) return null;
  const total = haversineDistance(originLat, originLon, destLat, destLon);
  const remaining = haversineDistance(flightLat, flightLon, destLat, destLon);
  return Math.max(0, Math.min(100, Math.round(((total - remaining) / total) * 100)));
}

export const Formatters = {
  msToKmh,
  metersToFeet,
  formatAltitude,
  formatSpeed,
  formatCoord,
  degreesToCardinal,
  haversineDistance,
  estimateRemainingTime,
  formatTimestamp,
  getFlightStatus,
  flightProgress,
};