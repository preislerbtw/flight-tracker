import { useEffect, useState } from 'react';
import type { AircraftInfo, AircraftPhoto } from '../../../types';
import { AircraftInfoAPI } from '../services/aircraftInfoAPI';

export function useAircraftInfo(icao24: string | null | undefined) {
  const [info, setInfo] = useState<AircraftInfo | null>(null);
  const [photo, setPhoto] = useState<AircraftPhoto | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!icao24) {
      setInfo(null);
      setPhoto(null);
      return;
    }

    let cancelled = false;

    async function load() {
      setLoading(true);

      const aircraftInfo = await AircraftInfoAPI.getAircraftInfo(icao24);
      if (cancelled) return;
      setInfo(aircraftInfo);

      if (aircraftInfo?.Registration) {
        const p = await AircraftInfoAPI.getAircraftPhoto(aircraftInfo.Registration);
        if (!cancelled) setPhoto(p);
      } else {
        setPhoto(null);
      }

      if (!cancelled) setLoading(false);
    }

    load();
    return () => { cancelled = true; };
  }, [icao24]);

  return { info, photo, loading };
}