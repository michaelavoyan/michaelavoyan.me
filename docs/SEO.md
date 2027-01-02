# SEO

Search and social discovery are implemented in the static HTML and checked in production.

## What is in place

- **Title and description**: `index.html` has a unique title and a meta description kept within
  SERP length (120–160 characters); `ProfilePage` shares the description.
- **Canonical**: `https://michaelavoyan.me/`; `www` 301s to the apex and HTTP 301s to HTTPS.
- **Indexing**: `meta robots` `index, follow, max-image-preview:large, max-snippet:-1`;
  `robots.txt` allows all crawlers (including AI crawlers) and points to `/sitemap.xml`.
- **Social cards**: Open Graph (`profile`, locale, title, description, URL, 1200x630 image with
  type, dimensions, alt and `secure_url`) and Twitter `summary_large_image` with image alt.
- **Structured data**: JSON-LD `@graph` with `Person` (role, bare email, location, employer,
  education, skills, languages, `sameAs` profiles), `Organization` (JobJade), `ProfilePage`
  (description, ISO 8601 `dateModified` with timezone, `keywords`, `hasPart` pointing to a
  `WebPageElement` for the Writing section), `WebSite`, and an `ItemList` of the 10 Medium
  `Article` entries (headline, URL, ISO 8601 `datePublished`, description, `inLanguage`, author
  link). The earlier `hasPart` -> `ItemList` Schema.org validator error is fixed by pointing
  `hasPart` at a `WebPageElement`. `htmlProblems` parses the JSON-LD and checks the core types are
  present, and `tests/seo-structure.test.ts` keeps the article list in sync with
  `src/features/writing/posts.ts`.
- **Sitemap**: `public/sitemap.xml` lists the homepage with a full ISO 8601 `lastmod` matching
  `ProfilePage.dateModified`, plus the Open Graph and portrait images (`image:image`). Update both
  timestamps when visible content changes.
- **404**: `public/404.html` is `noindex`; the home page is the only indexed URL.
- **Performance**: prerendered HTML, self-hosted subset fonts, preloaded display/body fonts and
  portrait (`fetchpriority="high"`), content hashed assets, immutable brand colours with dark
  theme via CSS tokens. The build inlines the Vite stylesheet and `public/theme.js` into the home
  page and adds their SHA-256 hashes to the `_headers` CSP, so render does not wait for a
  render-blocking CSS or script request; the 404 page keeps the external stylesheet and
  `/theme.js`.
- **Verification**: Google Search Console URL-prefix property verified with the
  `google-site-verification` meta tag in `index.html`.
- **Guards**: `scripts/production-checks.ts` (`htmlProblems`) fails `npm run test:production`
  when title, canonical, description, robots meta, OG title/image/`secure_url`, Twitter card,
  `h1`, section ids, skip link, the JSON-LD script, any of the
  `Person`/`Organization`/`ProfilePage`/`WebSite`/`WebPageElement` types, valid JSON-LD or the
  prerendered root are missing. The production health and smoke checks also fail when the CSP
  header lacks the hash for an inline executable script or style block, including attributed
  tags (data blocks and external scripts are ignored). `tests/production-checks.test.ts` covers
  each failure category (including missing script and invalid JSON), `tests/csp.test.ts` covers
  inline extraction and CSP hash matching, and `tests/inline-assets.test.ts` covers
  stylesheet/theme inlining and CSP header updates.

## After content changes

1. Keep the CV, JSON-LD facts, title/description and OG copy in sync (see the CV-sync rule in
   `AGENTS.md`).
2. When a Medium post is added to `posts.ts`, regenerate the `ItemList` articles in `index.html`
   (headline, URL, date, description, `inLanguage`; the test fails until they match).
3. Bump `ProfilePage.dateModified` in `index.html` and `<lastmod>` in `public/sitemap.xml` to the
   same ISO 8601 timestamp when the page content changes.
4. Run `npm run verify`, deploy and run `npm run test:production`; then use Search Console
   **URL Inspection** to request indexing if needed.

## Search Console

- Submit `sitemap.xml` under the verified `https://michaelavoyan.me/` property (not the `www`
  host).
- Google ignores `changefreq`/`priority`; they are intentionally omitted.
