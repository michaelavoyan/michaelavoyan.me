import {describe, expect, it} from 'vitest';
import {cx} from './cx';

describe('cx', () => {
  it('joins defined class names and skips falsy values', () => {
    expect(cx('a', 'b')).toBe('a b');
    expect(cx('a', false, null, undefined, '', 'b')).toBe('a b');
    expect(cx()).toBe('');
  });
});
