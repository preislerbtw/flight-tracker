// hook central: gerencia voos, busca e atualização

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Flight } from '../../../types';
import { useUserData } from '../../../shared/context/UserDataContext';
import { getSettings } from '../../../shared/utils/settings';
import { FlightAPI } from '../services/flightAPI';

export function useFlights() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [searchResult, setSearchResult] = useState<Flight | null>(null);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const settings = getSettings();
  const { addToHistory } = useUserData();

  const loadAreaFlights = useCallback(async () => {
    try {
      setError(null);
      const data = await FlightAPI.getFlightsByArea();
      setFlights(data);
      setTotalCount(data.length);
      setLastUpdate(new Date());
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Não foi possível carregar os voos. Tente novamente.',
      );
      console.error('[useFlights] loadAreaFlights:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    loadAreaFlights();

    if (settings.autoRefresh) {
      intervalRef.current = setInterval(loadAreaFlights, settings.refreshInterval * 1000);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const searchFlight = useCallback(
    async (callsign: string): Promise<Flight | null> => {
      if (!callsign?.trim()) return null;

      setSearching(true);
      setError(null);

      try {
        const result = await FlightAPI.getFlightByCallsign(callsign);

        if (!result) {
          setError(`Voo "${callsign.toUpperCase()}" não encontrado ou não está no ar.`);
          setSearchResult(null);
          addToHistory(callsign, null);
          return null;
        }

        setSearchResult(result);
        setSelectedFlight(result);
        addToHistory(callsign, result);

        // garante que o voo aparece no mapa mesmo fora da área carregada
        setFlights((prev) =>
          prev.some((f) => f.icao24 === result.icao24) ? prev : [...prev, result],
        );

        return result;
      } catch (err) {
        setError('Erro ao buscar voo. Verifique o número e tente novamente.');
        console.error('[useFlights] searchFlight:', err);
        return null;
      } finally {
        setSearching(false);
      }
    },
    [addToHistory],
  );

  const selectFlight = useCallback((flight: Flight | null) => {
    setSelectedFlight((prev) => (prev?.icao24 === flight?.icao24 ? null : flight));
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedFlight(null);
    setSearchResult(null);
    setError(null);
  }, []);

  const refresh = useCallback(() => {
    setLoading(true);
    loadAreaFlights();
  }, [loadAreaFlights]);

  return {
    flights,
    selectedFlight,
    searchResult,
    loading,
    searching,
    error,
    lastUpdate,
    totalCount,
    searchFlight,
    selectFlight,
    clearSelection,
    refresh,
    setError,
  };
}