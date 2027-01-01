export type ThemePreference = 'system' | 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme';

const THEME_PREFERENCES: readonly ThemePreference[] = ['system', 'light', 'dark'];
const THEME_COLORS: Record<'light' | 'dark', string> = {
  light: '#f6f6f2',
  dark: '#0b1422',
};

let currentPreference: ThemePreference | undefined;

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

/** Keep the browser theme-color metas in step with an explicit choice. */
function syncThemeColor(preference: ThemePreference): void {
  if (typeof document === 'undefined') return;
  const metas = Array.from(document.querySelectorAll('meta[name="theme-color"]'));
  for (const [index, meta] of metas.entries()) {
    if (preference === 'system') {
      const mode = index === 0 ? 'light' : 'dark';
      meta.setAttribute('media', `(prefers-color-scheme: ${mode})`);
      meta.setAttribute('content', THEME_COLORS[mode]);
    } else {
      meta.setAttribute('media', 'all');
      meta.setAttribute('content', THEME_COLORS[preference]);
    }
  }
}

/** Reflect a preference on the document (data-theme drives the CSS tokens). */
function applyThemeToDocument(preference: ThemePreference): void {
  const root = document.documentElement;
  if (preference === 'system') {
    delete root.dataset.theme;
  } else {
    root.dataset.theme = preference;
  }
  syncThemeColor(preference);
}

/** Apply a preference to the document and persist explicit choices (best effort). */
export function applyTheme(preference: ThemePreference): void {
  currentPreference = preference;
  applyThemeToDocument(preference);
  try {
    if (preference === 'system') {
      globalThis.localStorage.removeItem(THEME_STORAGE_KEY);
    } else {
      globalThis.localStorage.setItem(THEME_STORAGE_KEY, preference);
    }
  } catch {
    // Storage unavailable: the in-memory preference still drives this page view.
  }
}

const listeners = new Set<() => void>();

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent): void => {
    if (event.key !== THEME_STORAGE_KEY && event.key !== null) return;
    // Another tab changed the preference: read it, apply it to this document, then re-render.
    const next = readStoredTheme();
    currentPreference = next;
    applyThemeToDocument(next);
    listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function getThemeSnapshot(): ThemePreference {
  currentPreference ??= readStoredTheme();
  return currentPreference;
}

/** The prerendered header always starts at the system preference; the client snapshot updates it. */
export function getServerThemeSnapshot(): ThemePreference {
  return 'system';
}

export function setThemePreference(preference: ThemePreference): void {
  applyTheme(preference);
  for (const listener of listeners) listener();
}
