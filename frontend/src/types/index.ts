export type LatLon = [number, number];
export type Theme = 'dark' | 'light';

export interface Bounds {
  lamin: number;
  lamax: number;
  lomin: number;
  lomax: number;
}

export interface Flight {
  icao24: string;
  callsign: string;
  originCountry: string;
  timePosition: number | null;
  lastContact: number;
  longitude: number | null;
  latitude: number | null;
  baroAltitude: number | null; // metros
  onGround: boolean;
  velocity: number | null; // m/s
  trueTrack: number | null; // graus
  verticalRate: number | null; // m/s
  geoAltitude: number | null;
  squawk: string | null;
  spi: boolean;
  positionSource: number;
}

export interface NearbyFlight extends Flight {
  distanceKm: number;
}

export interface AirportInfo {
  iata: string;
  name: string;
  city: string;
  lat: number;
  lon: number;
}

export interface RouteSide {
  iata: string | null;
  icao: string | null;
  airport: string | null;
  city: string | null;
  scheduled: string | null;
  actual: string | null;
  delay: number;
  lat: number | null;
  lon: number | null;
}

export interface FlightRoute {
  departure: RouteSide;
  arrival: RouteSide;
  airline: string | null;
  status: string | null;
  departureInfo?: AirportInfo | null;
  arrivalInfo?: AirportInfo | null;
}

export interface Favorite {
  id: number;
  icao24: string;
  callsign: string;
  originCountry: string | null;
  createdAt: string; // ISO
}

export interface HistoryEntry {
  id: number;
  query: string;
  callsign: string | null;
  icao24: string | null;
  originCountry: string | null;
  searchedAt: string; // ISO
}

export interface Settings {
  autoRefresh: boolean;
  refreshInterval: number; // segundos
  showLabels: boolean;
  mapStyle: Theme;
}


export interface AircraftInfo {
  Registration: string;
  Type?: string;
  Manufacturer?: string;
  RegisteredOwners?: string;
  [key: string]: unknown;
}

export interface AircraftPhoto {
  link: string;
  photographer: string;
  thumbnail_large?: { src: string };
}

export interface Metar {
  fltCat?: string;
  wdir?: number | string | null;
  wspd?: number | null;
  visib?: number | string | null;
  temp?: number | null;
  altim?: number | null;
  rawOb?: string;
}

export interface Taf {
  rawTAF?: string;
}

export interface WeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  icon: string;
  description: string;
  city: string;
  lat: number;
  lon: number;
}