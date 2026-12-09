import type { Settings } from '../../types';

const KEY = 'ft_settings';

const DEFAULTS: Settings = {
  autoRefresh: true,
  refreshInterval: 60,
  showLabels: false,
  mapStyle: 'dark',
};

export function getSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

export function updateSettings(partial: Partial<Settings>): Settings {
  const updated = { ...getSettings(), ...partial };
  try {
    localStorage.setItem(KEY, JSON.stringify(updated));
  } catch {
    /* localStorage indisponível */
  }
  return updated;
}