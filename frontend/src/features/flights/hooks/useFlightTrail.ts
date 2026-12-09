import { useEffect, useRef, useState } from 'react';
import type { Flight, LatLon } from '../../../types';
import { FlightAPI } from '../services/flightAPI';

const MAX_TRAIL_POINTS = 120;

function dedupe(points: LatLon[]): LatLon[] {
  return points.filter((p, i) => i === 0 || p[0] !== points[i - 1][0] || p[1] !== points[i - 1][1]);
}

export function useFlightTrail(selectedFlight: Flight | null, flights: Flight[]) {
  const trailsRef = useRef<Record<string, LatLon[]>>({});
  const [trail, setTrail] = useState<LatLon[]>([]);

  // a cada poll, acrescenta a posição atual de cada voo
  useEffect(() => {
    if (!flights.length) return;

    const trails = trailsRef.current;

    flights.forEach(({ icao24, latitude, longitude }) => {
      if (!latitude || !longitude) return;

      if (!trails[icao24]) trails[icao24] = [];

      const last = trails[icao24].at(-1);
      if (last && last[0] === latitude && last[1] === longitude) return;

      trails[icao24] = [...trails[icao24].slice(-(MAX_TRAIL_POINTS - 1)), [latitude, longitude]];
    });

    if (selectedFlight?.icao24 && trails[selectedFlight.icao24]) {
      setTrail([...trails[selectedFlight.icao24]]);
    }
  }, [flights]);

  // ao selecionar um voo: mostra o que já tem e completa com o histórico do banco
  useEffect(() => {
    if (!selectedFlight) {
      setTrail([]);
      return;
    }

    const { icao24, latitude, longitude } = selectedFlight;
    const trails = trailsRef.current;
    let cancelled = false;

    if (!trails[icao24]) {
      trails[icao24] = latitude && longitude ? [[latitude, longitude]] : [];
    }
    setTrail([...trails[icao24]]);

    FlightAPI.getStoredTrail(icao24).then((stored) => {
      if (cancelled || !stored.length) return;
      const merged = dedupe([...stored, ...trails[icao24]]).slice(-MAX_TRAIL_POINTS);
      trails[icao24] = merged;
      setTrail([...merged]);
    });

    return () => { cancelled = true; };
  }, [selectedFlight?.icao24]);

  function clearTrail(icao24?: string) {
    if (icao24) {
      delete trailsRef.current[icao24];
    } else {
      trailsRef.current = {};
    }
    setTrail([]);
  }

  return { trail, clearTrail };
}