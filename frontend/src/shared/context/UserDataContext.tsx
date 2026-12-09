import {
  createContext, useCallback, useContext, useEffect, useMemo, useState,
  type ReactNode,
} from 'react';
import type { Favorite, Flight, HistoryEntry } from '../../types';
import { UserDataAPI } from '../lib/userDataAPI';

const MAX_HISTORY = 20;

type FavoriteInput = Pick<Flight, 'icao24' | 'callsign' | 'originCountry'>;

interface UserDataValue {
  favorites: Favorite[];
  history: HistoryEntry[];
  isFavorite: (icao24: string) => boolean;
  /** Retorna true se o voo passou a ser favorito, false se foi removido. Lança erro se a API falhar. */
  toggleFavorite: (flight: FavoriteInput) => Promise<boolean>;
  addToHistory: (query: string, result: Flight | null) => Promise<void>;
  clearHistory: () => Promise<void>;
}

const UserDataContext = createContext<UserDataValue | null>(null);

// Estado único de favoritos/histórico, compartilhado por App e Sidebar.
export function UserDataProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    UserDataAPI.getFavorites().then(setFavorites).catch((e) => console.warn('[favoritos]', e));
    UserDataAPI.getHistory().then(setHistory).catch((e) => console.warn('[histórico]', e));
  }, []);

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.icao24)), [favorites]);

  const isFavorite = useCallback(
    (icao24: string) => favoriteIds.has(icao24.toLowerCase()),
    [favoriteIds],
  );

  const toggleFavorite = useCallback(
    async (flight: FavoriteInput) => {
      const icao24 = flight.icao24.toLowerCase();
      const previous = favorites;

      if (favoriteIds.has(icao24)) {
        setFavorites((list) => list.filter((f) => f.icao24 !== icao24));
        try {
          await UserDataAPI.removeFavorite(icao24);
        } catch (err) {
          setFavorites(previous); // desfaz a atualização otimista
          throw err;
        }
        return false;
      }

      const optimistic: Favorite = {
        id: -Date.now(),
        icao24,
        callsign: flight.callsign,
        originCountry: flight.originCountry,
        createdAt: new Date().toISOString(),
      };
      setFavorites((list) => [optimistic, ...list]);
      try {
        const saved = await UserDataAPI.addFavorite({
          icao24,
          callsign: flight.callsign,
          originCountry: flight.originCountry,
        });
        setFavorites((list) => list.map((f) => (f.id === optimistic.id ? saved : f)));
      } catch (err) {
        setFavorites(previous);
        throw err;
      }
      return true;
    },
    [favorites, favoriteIds],
  );

  const addToHistory = useCallback(async (query: string, result: Flight | null) => {
    try {
      const entry = await UserDataAPI.addHistory({
        query,
        callsign: result?.callsign ?? query,
        icao24: result?.icao24,
        originCountry: result?.originCountry,
      });
      setHistory((list) =>
        [entry, ...list.filter((h) => h.query !== entry.query)].slice(0, MAX_HISTORY),
      );
    } catch (err) {
      console.warn('[histórico] não foi possível salvar', err);
    }
  }, []);

  const clearHistory = useCallback(async () => {
    const previous = history;
    setHistory([]);
    try {
      await UserDataAPI.clearHistory();
    } catch (err) {
      setHistory(previous);
      throw err;
    }
  }, [history]);

  const value = useMemo(
    () => ({ favorites, history, isFavorite, toggleFavorite, addToHistory, clearHistory }),
    [favorites, history, isFavorite, toggleFavorite, addToHistory, clearHistory],
  );

  return <UserDataContext.Provider value={value}>{children}</UserDataContext.Provider>;
}

export function useUserData(): UserDataValue {
  const ctx = useContext(UserDataContext);
  if (!ctx) throw new Error('useUserData deve ser usado dentro de <UserDataProvider>');
  return ctx;
}