import {useSyncExternalStore} from 'react';
import {
  getServerThemeSnapshot,
  getThemeSnapshot,
  nextThemePreference,
  setThemePreference,
  subscribeTheme,
  themeLabel,
  type ThemePreference,
} from './theme';
import styles from './ThemeToggle.module.css';

function ThemeIcon({preference}: {preference: ThemePreference}) {
  if (preference === 'light') {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    );
  }

  if (preference === 'dark') {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 7 7 0 1 0 20 14.5Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </svg>
  );
}

/** Cycles the site theme: system -> light -> dark -> system. */
export function ThemeToggle() {
  const preference = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);
  const next = nextThemePreference(preference);

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={() => {
        setThemePreference(next);
      }}
      aria-label={`Theme: ${themeLabel(preference)}. Switch to ${themeLabel(next)}`}
      title={`Theme: ${themeLabel(preference)}`}
    >
      <span className={styles.icon}>
        <ThemeIcon preference={preference} />
      </span>
      <span className={styles.label}>{themeLabel(preference)}</span>
    </button>
  );
}
