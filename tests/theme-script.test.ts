// @vitest-environment node
import {readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import {THEME_STORAGE_KEY} from '../src/features/site/theme.ts';

describe('public/theme.js', () => {
  it('uses the same storage key and theme colours as the theme module', () => {
    const script = readFileSync('public/theme.js', 'utf8');
    expect(script).toContain(`'${THEME_STORAGE_KEY}'`);
    expect(script).toContain("'light'");
    expect(script).toContain("'dark'");
    expect(script).toContain('#f6f6f2');
    expect(script).toContain('#0b1422');
  });
});
