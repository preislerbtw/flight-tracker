import { useEffect, useState } from 'react';
import type { Metar, Taf } from '../../../types';
import { AirportInfoAPI } from '../services/airportInfoAPI';

export function useAirportWeather(icaoCode: string | null | undefined) {
  const [metar, setMetar] = useState<Metar | null>(null);
  const [taf, setTaf] = useState<Taf | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!icaoCode) {
      setMetar(null);
      setTaf(null);
      return;
    }

    let cancelled = false;

    async function load() {
      setLoading(true);
      const [m, t] = await Promise.all([
        AirportInfoAPI.getMetar(icaoCode),
        AirportInfoAPI.getTaf(icaoCode),
      ]);
      if (!cancelled) {
        setMetar(m);
        setTaf(t);
        setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [icaoCode]);

  return { metar, taf, loading };
}