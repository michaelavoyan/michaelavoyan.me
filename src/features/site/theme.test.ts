import {afterEach, describe, expect, it, vi} from 'vitest';
import {
  applyTheme,
  getServerThemeSnapshot,
  getThemeSnapshot,
  isThemePreference,
  nextThemePreference,
  readStoredTheme,
  setThemePreference,
  subscribeTheme,
  themeLabel,
} from './theme';

afterEach(() => {
  vi.restoreAllMocks();
  applyTheme('system');
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  document.head.innerHTML = '';
});

describe('theme preference', () => {
  it('cycles system -> light -> dark -> system and labels each state', () => {
    expect(nextThemePreference('system')).toBe('light');
    expect(nextThemePreference('light')).toBe('dark');
    expect(nextThemePreference('dark')).toBe('system');
    expect(themeLabel('system')).toBe('System');
    expect(themeLabel('light')).toBe('Light');
    expect(themeLabel('dark')).toBe('Dark');
  });

  it('validates stored values and defaults to system', () => {
    expect(isThemePreference('dark')).toBe(true);
    expect(isThemePreference('blue')).toBe(false);
    expect(isThemePreference(null)).toBe(false);
    expect(readStoredTheme()).toBe('system');
    localStorage.setItem('theme', 'bogus');
    expect(readStoredTheme()).toBe('system');
    expect(getServerThemeSnapshot()).toBe('system');
  });

  it('applies explicit choices to the document and storage, and removes them for system', () => {
    applyTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(readStoredTheme()).toBe('dark');

    applyTheme('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem('theme')).toBe('light');

    applyTheme('system');
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(localStorage.getItem('theme')).toBeNull();
  });

  it('notifies subscribers when the preference changes', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeTheme(listener);
    setThemePreference('dark');
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    setThemePreference('system');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('falls back to system when storage is unavailable', () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(readStoredTheme()).toBe('system');
    getItem.mockRestore();
  });

  it('advances and applies the preference when storage writes are blocked', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    applyTheme('system');

    setThemePreference('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(getThemeSnapshot()).toBe('light');

    setThemePreference('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(getThemeSnapshot()).toBe('dark');

    setThemePreference('system');
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(getThemeSnapshot()).toBe('system');
    setItem.mockRestore();
  });

  it('applies the stored theme on cross-tab storage events', () => {
    applyTheme('system');
    const listener = vi.fn();
    const unsubscribe = subscribeTheme(listener);

    localStorage.setItem('theme', 'dark');
    window.dispatchEvent(new StorageEvent('storage', {key: 'theme', newValue: 'dark'}));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(getThemeSnapshot()).toBe('dark');
    expect(listener).toHaveBeenCalledTimes(1);

    localStorage.removeItem('theme');
    window.dispatchEvent(new StorageEvent('storage', {key: 'theme', newValue: null}));
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(getThemeSnapshot()).toBe('system');
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
  });

  it('keeps the browser theme-color metas in step with an explicit choice', () => {
    document.head.innerHTML =
      '<meta name="theme-color" content="#f6f6f2" media="(prefers-color-scheme: light)">' +
      '<meta name="theme-color" content="#0b1422" media="(prefers-color-scheme: dark)">';
    const metas = Array.from(document.querySelectorAll('meta[name="theme-color"]'));

    applyTheme('dark');
    expect(metas.map((meta) => meta.getAttribute('content'))).toEqual(['#0b1422', '#0b1422']);
    expect(metas.map((meta) => meta.getAttribute('media'))).toEqual(['all', 'all']);

    applyTheme('system');
    expect(metas.map((meta) => meta.getAttribute('content'))).toEqual(['#f6f6f2', '#0b1422']);
    expect(metas.map((meta) => meta.getAttribute('media'))).toEqual([
      '(prefers-color-scheme: light)',
      '(prefers-color-scheme: dark)',
    ]);
  });
});
