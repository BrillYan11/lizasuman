---
title: SumanExpress Knowledge Graph
tags:
  - moc
  - suman-express
  - architecture
aliases:
  - SumanExpress MOC
  - Vault Home
updated: 2026-12-31
---

# SumanExpress Knowledge Graph

Central Map of Content for **SumanExpress** (`lizasuman`), an Expo Router (Web + iOS/Android) storefront and fulfillment app backed by Supabase Auth/PostgreSQL and deployed on Vercel.

> [!info] Live Environment
> - **Web App:** [lizasuman.vercel.app](https://lizasuman.vercel.app)
> - **Repository:** [github.com/BrillYan11/lizasuman](https://github.com/BrillYan11/lizasuman) (Git SHA-256)
> - **Visual Graph:** Open [[Architecture.canvas]] in Obsidian for the interactive node-and-edge view.

## Architecture Clusters

- [[Screens & Routing]] — 13 Expo Router routes, role-gated navigation, cart-to-login checkout redirect.
- [[Components]] — `ProductCard` (with click-to-zoom modal), `CartItem`, `DeliveryForm`, `RoleHeaderNav`, `Skeleton`, `CookieBanner`.
- [[Hooks & State]] — `AuthProvider` (`useAuth`) and `CartProvider` (`useCart`) context graph.
- [[Domain Logic & Tests]] — Pure validation, `+639` phone helpers, spam guard, staff role checks, and `node --test` suite.
- [[Database & Security]] — Supabase PostgreSQL tables, RLS policies, `handle_new_user()` trigger, and security headers.
- [[Design System]] — Banana-leaf & rice-husk palette, `Fraunces` + `Plus Jakarta Sans`, WCAG AA contrast, and `DESIGN.md`.
- [[Deployment & CI]] — Vercel single-bundle static export (`asyncRoutes: false`) and Node 24 SHA-256 GitHub Actions CI.

## System Flow

```mermaid
flowchart LR
  Catalog["Catalog (/)"] --> Cart["Bag (/cart)"]
  Cart --> Auth["Auth (/auth)"]
  Auth --> Checkout["Checkout (/checkout)"]
  Checkout --> Orders["Orders (/orders)"]
  Vendor["Vendor (/vendor)"] --> DB[("Supabase PostgreSQL")]
  Delivery["Delivery (/delivery)"] --> DB
  Checkout --> DB
  DB --> Orders
```

## Quick Open Checklist

> [!tip] Opening in Obsidian
> 1. Open **Obsidian** → **Open folder as vault** → select `c:\Users\Administrator\Documents\Hermes\suman-app\vault`.
> 2. Open **Graph View** (`Ctrl+G`) to explore wikilink clusters, or open [[Architecture.canvas]] for the curated system map.
