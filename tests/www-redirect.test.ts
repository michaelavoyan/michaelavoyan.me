// @vitest-environment node
import {describe, expect, it} from 'vitest';
import worker from '../cloudflare/www-redirect/index.js';

function locationOf(res: Response): URL {
  const location = res.headers.get('location');
  expect(location).not.toBeNull();
  return new URL(location ?? '');
}

describe('www redirect worker', () => {
  it('301-redirects the www host to the apex, preserving path and query', async () => {
    const res = await worker.fetch(new Request('https://www.michaelavoyan.me/work?x=1&y=2'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://michaelavoyan.me/work?x=1&y=2');
  });

  it('redirects http www requests to https apex and keeps the root path', async () => {
    const res = await worker.fetch(new Request('http://www.michaelavoyan.me/'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://michaelavoyan.me/');
  });

  it('never redirects off-site for a protocol-relative lookalike path', async () => {
    const res = await worker.fetch(
      new Request('https://www.michaelavoyan.me//evil.example/path?x=1'),
    );
    expect(res.status).toBe(301);
    const location = locationOf(res);
    expect(location.origin).toBe('https://michaelavoyan.me');
    expect(location.pathname).toBe('//evil.example/path');
    expect(location.search).toBe('?x=1');
  });

  it('never redirects off-site for a backslash lookalike path', async () => {
    const res = await worker.fetch(new Request('https://www.michaelavoyan.me/\\evil.example'));
    expect(res.status).toBe(301);
    const location = locationOf(res);
    expect(location.origin).toBe('https://michaelavoyan.me');
    expect(location.hostname).toBe('michaelavoyan.me');
  });
});
