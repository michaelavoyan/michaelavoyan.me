# SEO

Search and social discovery are implemented in the static HTML and checked in production.

## What is in place

- **Title and description**: `index.html` has a unique title and meta description; `ProfilePage`
  shares the description.
- **Canonical**: `https://michaelavoyan.me/`; `www` 301s to the apex and HTTP 301s to HTTPS.
- **Indexing**: `meta robots` `index, follow, max-image-preview:large, max-snippet:-1`;
  `robots.txt` allows all crawlers (including AI crawlers) and points to `/sitemap.xml`.
- **Social cards**: Open Graph (`profile`, locale, title, description, URL, 1200x630 image with
  type, dimensions and alt) and Twitter `summary_large_image` with image alt.
- **Structured data**: JSON-LD `@graph` with `Person` (role, email, location, employer,
  education, skills, languages, `sameAs` profiles), `Organization` (JobJade), `ProfilePage`
  and `WebSite`; `htmlProblems` parses the JSON-LD and checks all four types are present.
- **Sitemap**: `public/sitemap.xml` lists the homepage with `lastmod` and the Open Graph image
  (`image:image`). Update `lastmod` when visible content changes.
- **404**: `public/404.html` is `noindex`; the home page is the only indexed URL.
- **Performance**: prerendered HTML, self-hosted subset fonts, preloaded display/body fonts and
  portrait, content hashed assets, immutable brand colours with dark theme via CSS tokens.
- **Verification**: Google Search Console URL-prefix property verified with the
  `google-site-verification` meta tag in `index.html`.
- **Guards**: `scripts/production-checks.ts` (`htmlProblems`) fails `npm run test:production`
  when title, canonical, description, robots meta, OG title/image, Twitter card, `h1`, section
  ids, skip link, the JSON-LD script, any of the `Person`/`Organization`/`ProfilePage`/`WebSite`
  types, valid JSON-LD or the prerendered root are missing. `tests/production-checks.test.ts`
  covers each failure category (including missing script and invalid JSON).

## After content changes

1. Keep the CV, JSON-LD facts, title/description and OG copy in sync (see the CV-sync rule in
   `AGENTS.md`).
2. Bump `<lastmod>` in `public/sitemap.xml` when the page content changes.
3. Run `npm run verify`, deploy and run `npm run test:production`; then use Search Console
   **URL Inspection** to request indexing if needed.

## Search Console

- Submit `sitemap.xml` under the verified `https://michaelavoyan.me/` property (not the `www`
  host).
- Google ignores `changefreq`/`priority`; they are intentionally omitted.
