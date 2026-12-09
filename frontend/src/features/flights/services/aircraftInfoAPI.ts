import type { AircraftInfo, AircraftPhoto } from '../../../types';
import { apiOrNull } from '../../../shared/lib/api';

// registro/modelo via hexdb.io e foto via Planespotters (o backend faz o proxy e o cache)
async function getAircraftInfo(icao24: string | null | undefined): Promise<AircraftInfo | null> {
  if (!icao24) return null;
  try {
    return await apiOrNull<AircraftInfo>(`/api/aircraft/${icao24.toLowerCase()}`);
  } catch {
    return null;
  }
}

async function getAircraftPhoto(registration: string | null | undefined): Promise<AircraftPhoto | null> {
  if (!registration) return null;
  try {
    return await apiOrNull<AircraftPhoto>(`/api/aircraft/photo/${encodeURIComponent(registration)}`);
  } catch {
    return null;
  }
}

export const AircraftInfoAPI = { getAircraftInfo, getAircraftPhoto };