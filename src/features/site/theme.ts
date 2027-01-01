export type ThemePreference = 'system' | 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme';

const THEME_PREFERENCES: readonly ThemePreference[] = ['system', 'light', 'dark'];

export function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === 'string' && (THEME_PREFERENCES as readonly string[]).includes(value);
}

/** The next preference when the toggle is pressed: system -> light -> dark -> system. */
export function nextThemePreference(current: ThemePreference): ThemePreference {
  const index = THEME_PREFERENCES.indexOf(current);
  return THEME_PREFERENCES[(index + 1) % THEME_PREFERENCES.length] ?? 'system';
}

export function themeLabel(preference: ThemePreference): string {
  switch (preference) {
    case 'light':
      return 'Light';
    case 'dark':
      return 'Dark';
    default:
      return 'System';
  }
}

/** Stored choice, or system when nothing valid is stored or storage is unavailable. */
export function readStoredTheme(): ThemePreference {
  try {
    const value = globalThis.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(value) ? value : 'system';
  } catch {
    return 'system';
  }
}

/** Apply a preference to the document and persist explicit choices. */
export function applyTheme(preference: ThemePreference): void {
  const root = document.documentElement;
  if (preference === 'system') {
    delete root.dataset.theme;
    try {
      globalThis.localStorage.removeItem(THEME_STORAGE_KEY);
    } catch {
      // storage unavailable: the CSS system preference still applies
    }
    return;
  }
  root.dataset.theme = preference;
  try {
    globalThis.localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // storage unavailable: the choice applies for this page view only
  }
}

const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of listeners) listener();
}

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent): void => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function getThemeSnapshot(): ThemePreference {
  return readStoredTheme();
}

/** The prerendered header always starts at the system preference; the client snapshot updates it. */
export function getServerThemeSnapshot(): ThemePreference {
  return 'system';
}

export function setThemePreference(preference: ThemePreference): void {
  applyTheme(preference);
  notify();
}
