// @vitest-environment node
import {readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import {POSTS} from '../src/features/writing/posts.ts';

const html = readFileSync('index.html', 'utf8');
const sitemap = readFileSync('public/sitemap.xml', 'utf8');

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
      expect(article.description).toBe(post.summary);
      expect(article.inLanguage).toBe('en');
      expect(post.datetime).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:[+-]\d{2}:\d{2}|Z)$/);
    }
  });

  it('links ProfilePage.hasPart to a CreativeWork and keeps the article list separate', () => {
    const graph = jsonLdGraph();
    const profile = graph.find((node) => node['@type'] === 'ProfilePage');
    expect(profile?.hasPart).toEqual([{'@id': 'https://michaelavoyan.me/#writing'}]);
    const writing = graph.find((node) => node['@id'] === 'https://michaelavoyan.me/#writing');
    expect(writing?.['@type']).toBe('WebPageElement');
    const list = graph.find((node) => node['@type'] === 'ItemList');
    expect(list?.['@id']).toBe('https://michaelavoyan.me/#writing-list');
  });

  it('keeps sitemap lastmod and images in sync with the structured data', () => {
    const profile = jsonLdGraph().find((node) => node['@type'] === 'ProfilePage');
    expect(sitemap).toContain(`<lastmod>${String(profile?.dateModified)}</lastmod>`);
    expect(sitemap).toContain(
      '<image:loc>https://michaelavoyan.me/assets/og-image.jpg</image:loc>',
    );
    expect(sitemap).toContain(
      '<image:loc>https://michaelavoyan.me/assets/portrait-860.jpg</image:loc>',
    );
  });

  it('keeps social and indexing meta tags present', () => {
    for (const required of [
      'name="robots" content="index, follow, max-image-preview:large, max-snippet:-1"',
      'property="og:locale" content="en_US"',
      'property="og:image:type" content="image/jpeg"',
      'property="og:image:secure_url" content="https://michaelavoyan.me/assets/og-image.jpg"',
      'name="twitter:image:alt"',
    ]) {
      expect(html).toContain(required);
    }
  });

  it('declares Person.email as a bare address', () => {
    const person = jsonLdGraph().find((node) => node['@type'] === 'Person');
    expect(person?.email).toBe('michael.avoyan@gmail.com');
  });
});
