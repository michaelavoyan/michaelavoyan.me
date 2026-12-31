#!/bin/sh
# Build the React app and publish dist/ to Cloudflare Pages (project: michaelavoyan-me).
set -eu
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"
npm run build
npx --no-install wrangler pages deploy dist --project-name michaelavoyan-me --branch main
