import type { AirportInfo, Bounds, Flight, LatLon } from '../../../types';
import { api, apiOrNull } from '../../../shared/lib/api';

// região da América do Sul (o backend usa o mesmo recorte como padrão)
const DEFAULT_BOUNDS: Bounds = {
  lamin: -34,
  lamax: 6,
  lomin: -74,
  lomax: -32,
};

async function getFlightsByArea(bounds: Bounds = DEFAULT_BOUNDS): Promise<Flight[]> {
  const qs = new URLSearchParams({
    lamin: String(bounds.lamin),
    lamax: String(bounds.lamax),
    lomin: String(bounds.lomin),
    lomax: String(bounds.lomax),
  });
  return api<Flight[]>(`/api/flights?${qs}`);
}

// busca um voo ativo pelo callsign; null se não estiver no ar
async function getFlightByCallsign(callsign: string): Promise<Flight | null> {
  if (!callsign || callsign.length < 3) throw new Error('Callsign inválido');
  const q = encodeURIComponent(callsign.trim().toUpperCase());
  return apiOrNull<Flight>(`/api/flights/search?callsign=${q}`);
}

// trilha gravada no banco (só existe para aeronaves favoritadas)
async function getStoredTrail(icao24: string, hours = 6): Promise<LatLon[]> {
  try {
    return await api<LatLon[]>(`/api/flights/${icao24}/trail?hours=${hours}`);
  } catch {
    return [];
  }
}

const AIRPORTS_DB: Record<string, AirportInfo> = {
  // brasil
  SBGR: { iata: 'GRU', name: 'São Paulo–Guarulhos', city: 'São Paulo', lat: -23.4356, lon: -46.4731 },
  SBBR: { iata: 'BSB', name: 'Brasília Internacional', city: 'Brasília', lat: -15.8711, lon: -47.9186 },
  SBGL: { iata: 'GIG', name: 'Rio de Janeiro–Galeão', city: 'Rio de Janeiro', lat: -22.8099, lon: -43.2505 },
  SBCF: { iata: 'CNF', name: 'Belo Horizonte–Confins', city: 'Belo Horizonte', lat: -19.6244, lon: -43.9719 },
  SBSV: { iata: 'SSA', name: 'Salvador–Deputado Luís Eduardo', city: 'Salvador', lat: -12.9086, lon: -38.3225 },
  SBRF: { iata: 'REC', name: 'Recife–Guararapes', city: 'Recife', lat: -8.1265, lon: -34.9237 },
  SBFZ: { iata: 'FOR', name: 'Fortaleza–Pinto Martins', city: 'Fortaleza', lat: -3.7763, lon: -38.5326 },
  SBPA: { iata: 'POA', name: 'Porto Alegre–Salgado Filho', city: 'Porto Alegre', lat: -29.9944, lon: -51.1714 },
  SBCT: { iata: 'CWB', name: 'Curitiba–Afonso Pena', city: 'Curitiba', lat: -25.5285, lon: -49.1758 },
  SBMN: { iata: 'MAO', name: 'Manaus–Eduardo Gomes', city: 'Manaus', lat: -3.0386, lon: -60.0497 },
  // eua
  KJFK: { iata: 'JFK', name: 'John F. Kennedy Internacional', city: 'Nova York', lat: 40.6413, lon: -73.7781 },
  KLAX: { iata: 'LAX', name: 'Los Angeles Internacional', city: 'Los Angeles', lat: 33.9425, lon: -118.4081 },
  KORD: { iata: 'ORD', name: "O'Hare Internacional", city: 'Chicago', lat: 41.9742, lon: -87.9073 },
  KMIA: { iata: 'MIA', name: 'Miami Internacional', city: 'Miami', lat: 25.7959, lon: -80.287 },
  KATL: { iata: 'ATL', name: 'Atlanta Hartsfield–Jackson', city: 'Atlanta', lat: 33.6407, lon: -84.4277 },
  // europa
  EGLL: { iata: 'LHR', name: 'Londres Heathrow', city: 'Londres', lat: 51.4775, lon: -0.4614 },
  LFPG: { iata: 'CDG', name: 'Paris Charles de Gaulle', city: 'Paris', lat: 49.0097, lon: 2.5479 },
  EDDF: { iata: 'FRA', name: 'Frankfurt Internacional', city: 'Frankfurt', lat: 50.0379, lon: 8.5622 },
  LEMD: { iata: 'MAD', name: 'Madrid Barajas', city: 'Madri', lat: 40.4719, lon: -3.5626 },
  LIRF: { iata: 'FCO', name: 'Roma Fiumicino', city: 'Roma', lat: 41.8003, lon: 12.2389 },
  // américa latina
  SEQM: { iata: 'UIO', name: 'Quito Internacional', city: 'Quito', lat: -0.1292, lon: -78.3575 },
  SKBO: { iata: 'BOG', name: 'Bogotá El Dorado', city: 'Bogotá', lat: 4.7016, lon: -74.1469 },
  SAEZ: { iata: 'EZE', name: 'Buenos Aires Ezeiza', city: 'Buenos Aires', lat: -34.8222, lon: -58.5358 },
  SCEL: { iata: 'SCL', name: 'Santiago Arturo Merino Benítez', city: 'Santiago', lat: -33.393, lon: -70.7858 },
  MMMX: { iata: 'MEX', name: 'Cidade do México Internacional', city: 'Cidade do México', lat: 19.4363, lon: -99.0721 },
};

function getAirportInfo(icaoCode: string | null | undefined): AirportInfo | null {
  if (!icaoCode) return null;
  return AIRPORTS_DB[icaoCode.toUpperCase()] ?? null;
}

export const FlightAPI = {
  getFlightsByArea,
  getFlightByCallsign,
  getStoredTrail,
  getAirportInfo,
  DEFAULT_BOUNDS,
};