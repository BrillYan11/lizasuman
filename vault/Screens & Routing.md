---
title: Screens & Routing
tags:
  - cluster/screens
  - expo-router
updated: 2026-12-31
---

# Screens & Routing

Expo Router static web export (`app/`) renders 12 static HTML routes backed by a single hydrated client bundle. Connected to [[Components]], [[Hooks & State]], and [[Domain Logic & Tests]].

## Root & HTML Shell

| File | Responsibility | Key Connections |
|------|----------------|-----------------|
| `app/+html.tsx` | Static HTML head, SEO meta, OG/Twitter tags, Google Fonts (`Fraunces`, `Plus Jakarta Sans`), `useServerDocumentContext()` | [[Design System]], [[Deployment & CI]] |
| `app/_layout.tsx` | Wraps `AuthProvider`, `CartProvider`, `Stack`, `HeaderBackButton`, `RoleHeaderNav`, and `CookieBanner` | [[Hooks & State]], [[Components]] |
| `app/+not-found.tsx` | Custom 404 screen (copied to `dist/404.html` on Vercel) | [[Deployment & CI]] |

## Customer & Staff Routes

| Route | File | Access / Behavior |
|-------|------|-------------------|
| `/` | `app/index.tsx` | Banana-leaf hero band, role-gated nav (`Delivery` / `Vendor` hidden for guests & customers), menu sheet (`MenuListSkeleton`), Facebook follow card, sticky CTA bar |
| `/cart` | `app/cart.tsx` | Bag review; redirects signed-out users to `/auth?next=/checkout` before checkout |
| `/checkout` | `app/checkout.tsx` | Sign-in guard, `+639` phone + address form, spam guard, inserts into `orders` + `order_items`, fires `trackEvent('order_placed')` |
| `/order-success` | `app/order-success.tsx` | Order confirmation with links to `/orders` and `/` |
| `/auth` | `app/auth.tsx` | Sign in / Sign up (`Last name`, `First name`, `M.I.`, `+639` + 9 digits, password eye toggles, confirm password, `?next=` redirect) |
| `/orders` | `app/orders.tsx` | Customer order history (`CardListSkeleton`) with Supabase Realtime subscription on `orders` |
| `/delivery` | `app/delivery.tsx` | Role-gated (`delivery` / `vendor`), Google Maps link, status transitions `confirmed` → `delivering` → `delivered` |
| `/vendor` | `app/vendor.tsx` | Role-gated (`vendor`), add/edit/delete products (with compressed photo upload), confirm/cancel orders |
| `/privacy`, `/terms` | `app/privacy.tsx`, `app/terms.tsx` | Legal pages linked from catalog footer and cookie banner |

## Related Notes

- [[Home]]
- [[Components]]
- [[Hooks & State]]
- [[Database & Security]]
