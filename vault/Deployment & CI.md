---
title: Deployment & CI
tags:
  - cluster/devops
  - vercel
  - github-actions
updated: 2026-12-31
---

# Deployment & CI

Automated static web deployment on Vercel paired with Node 24 verification in GitHub Actions.

## Vercel (`vercel.json` + `app.json`)
- **Build command:** `rm -rf dist && npx expo export -p web --clear && cp dist/+not-found.html dist/404.html`
- **Bundling:** `asyncRoutes: false` in `app.json` emits a single `entry-*.js` bundle alongside 12 pre-rendered static HTML routes (preventing split-chunk 404s on Vercel).
- **Security & caching headers:** `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and 1-year immutable `Cache-Control` on `/_expo/static/*`.
- **Static SEO assets (`public/`):** `robots.txt`, `sitemap.xml`, `og-image.png` (1200×630), `favicon.svg`, `favicon.png`.

## GitHub Actions (`.github/workflows/deploy.yml`)
- Runs on `push` and `pull_request` to `main`.
- Uses direct `git clone --depth=1` with `github.token` for **Git SHA-256** repository compatibility (`BrillYan11/lizasuman`).
- Runs on **Node 24**: `npm install` → `npm test` → `npm run typecheck` → `npm run build`.

## Related Notes

- [[Home]]
- [[Screens & Routing]]
- [[Domain Logic & Tests]]
- [[Database & Security]]
