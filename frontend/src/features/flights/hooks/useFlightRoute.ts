import { useEffect, useState } from 'react';
import type { Flight, FlightRoute } from '../../../types';
import { RouteAPI } from '../services/routeAPI';

export function useFlightRoute(selectedFlight: Flight | null) {
  const [route, setRoute] = useState<FlightRoute | null>(null);
  const [loadingRoute, setLoadingRoute] = useState(false);

  useEffect(() => {
    if (!selectedFlight) {
      setRoute(null);
      return;
    }

    const { callsign } = selectedFlight;
    if (!callsign || callsign === 'N/A') {
      setRoute(null);
      return;
    }

    let cancelled = false;

    async function fetchRoute() {
      setLoadingRoute(true);
      try {
        const result = await RouteAPI.getRouteByCallsign(callsign);
        if (!cancelled) setRoute(result);
      } catch (err) {
        console.warn('[useFlightRoute]', err);
        if (!cancelled) setRoute(null);
      } finally {
        if (!cancelled) setLoadingRoute(false);
      }
    }

    fetchRoute();
    return () => { cancelled = true; };
  }, [selectedFlight?.icao24]);

  return { route, loadingRoute };
}