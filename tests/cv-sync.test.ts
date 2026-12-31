// @vitest-environment node
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import {SITE} from '../src/shared/site';

describe('CV cache busting', () => {
  it('versions the resume URL with the current PDF content hash', () => {
    const pdf = readFileSync(new URL('../public/files/michael-avoyan-resume.pdf', import.meta.url));
    const hash = createHash('sha256').update(pdf).digest('hex').slice(0, 8);
    expect(SITE.resume).toBe(`/files/michael-avoyan-resume.pdf?v=${hash}`);
  });
});
