// @vitest-environment node
import {readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import {POSTS} from '../src/features/writing/posts.ts';

const html = readFileSync('index.html', 'utf8');

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function jsonLdGraph(): Record<string, unknown>[] {
  const match = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html);
  expect(match?.[1]).toBeDefined();
  const parsed: unknown = JSON.parse(match?.[1] ?? '');
  expect(isRecord(parsed)).toBe(true);
  const graph = isRecord(parsed) ? parsed['@graph'] : undefined;
  expect(Array.isArray(graph)).toBe(true);
  return Array.isArray(graph) ? graph.filter(isRecord) : [];
}

describe('SEO structure', () => {
  it('keeps the meta description in SERP range and matches the ProfilePage description', () => {
    const match = /<meta\s+name="description"\s+content="([^"]+)"/.exec(html);
    const description = match?.[1] ?? '';
    expect(description.length).toBeGreaterThanOrEqual(120);
    expect(description.length).toBeLessThanOrEqual(160);
    const profile = jsonLdGraph().find((node) => node['@type'] === 'ProfilePage');
    expect(profile?.description).toBe(description);
    expect(profile?.dateModified).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:[+-]\d{2}:\d{2}|Z)$/,
    );
    expect(Array.isArray(profile?.keywords)).toBe(true);
  });

  it('declares every writing post as an Article in the ItemList, in order', () => {
    const list = jsonLdGraph().find((node) => node['@type'] === 'ItemList');
    expect(list?.numberOfItems).toBe(POSTS.length);
    const elements = list?.itemListElement;
    expect(Array.isArray(elements)).toBe(true);
    const items = Array.isArray(elements) ? elements.filter(isRecord) : [];
    expect(items).toHaveLength(POSTS.length);
    for (const [index, post] of POSTS.entries()) {
      const listItem = items[index];
      expect(listItem?.position).toBe(index + 1);
      const article = listItem?.item;
      expect(isRecord(article)).toBe(true);
      if (!isRecord(article)) continue;
      expect(article['@type']).toBe('Article');
      expect(article.headline).toBe(post.title);
      expect(article.url).toBe(post.href);
      expect(article.datePublished).toBe(post.datetime);
      expect(post.datetime).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:[+-]\d{2}:\d{2}|Z)$/);
    }
  });

  it('keeps social and indexing meta tags present', () => {
    for (const required of [
      'name="robots" content="index, follow, max-image-preview:large, max-snippet:-1"',
      'property="og:locale" content="en_US"',
      'property="og:image:type" content="image/jpeg"',
      'name="twitter:image:alt"',
    ]) {
      expect(html).toContain(required);
    }
  });
});
