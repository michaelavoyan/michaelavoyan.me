import {afterEach, describe, expect, it, vi} from 'vitest';
import {
  applyTheme,
  getServerThemeSnapshot,
  isThemePreference,
  nextThemePreference,
  readStoredTheme,
  setThemePreference,
  subscribeTheme,
  themeLabel,
} from './theme';

afterEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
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
});
