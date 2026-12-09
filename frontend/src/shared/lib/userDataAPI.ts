import type { Favorite, HistoryEntry } from '../../types';
import { api } from './api';

interface HistoryInput {
  query: string;
  callsign?: string;
  icao24?: string;
  originCountry?: string;
}

export const UserDataAPI = {
  getFavorites: () => api<Favorite[]>('/api/favorites'),

  addFavorite: (fav: { icao24: string; callsign: string; originCountry?: string }) =>
    api<Favorite>('/api/favorites', { method: 'POST', body: JSON.stringify(fav) }),

  removeFavorite: (icao24: string) =>
    api<void>(`/api/favorites/${icao24}`, { method: 'DELETE' }),

  getHistory: () => api<HistoryEntry[]>('/api/history'),

  addHistory: (entry: HistoryInput) =>
    api<HistoryEntry>('/api/history', { method: 'POST', body: JSON.stringify(entry) }),

  clearHistory: () => api<void>('/api/history', { method: 'DELETE' }),
};