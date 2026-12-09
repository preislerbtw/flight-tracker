import type { Metar, Taf } from '../../../types';
import { apiOrNull } from '../../../shared/lib/api';

async function fetchOrNull<T>(icaoCode: string | null | undefined, kind: 'metar' | 'taf'): Promise<T | null> {
  if (!icaoCode) return null;
  try {
    return await apiOrNull<T>(`/api/airports/${icaoCode.toUpperCase()}/${kind}`);
  } catch {
    return null;
  }
}

export const AirportInfoAPI = {
  getMetar: (icao: string | null | undefined) => fetchOrNull<Metar>(icao, 'metar'),
  getTaf: (icao: string | null | undefined) => fetchOrNull<Taf>(icao, 'taf'),
};