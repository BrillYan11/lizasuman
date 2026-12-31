---
title: Components
tags:
  - cluster/components
  - ui
updated: 2026-12-31
---

# Components

Reusable UI primitives under `components/`, styled strictly with tokens from [[Design System]] (`constants/Colors.ts`).

## Component Inventory

| Component | File | Used By | Highlights |
|-----------|------|---------|------------|
| `ProductCard` | `components/ProductCard.tsx` | `app/index.tsx` | Menu-board row, `alt` thumbnails, live in-bag count (`Add another (N)`), click-to-zoom `Modal` (`resizeMode="contain"`) |
| `CartItem` | `components/CartItem.tsx` | `app/cart.tsx` | Quantity `−` / `+` controls capped by stock, subtotal, remove button |
| `DeliveryForm` | `components/DeliveryForm.tsx` | `app/checkout.tsx` | Delivery address, fixed `+639` prefix + 9-digit numeric phone input, optional GPS lat/lng |
| `RoleHeaderNav` | `components/RoleHeaderNav.tsx` | `app/_layout.tsx` | Circular chevron-left `Go back` icon + role-aware `Menu`, `Orders`, `Delivery`, `Vendor`, `Account` pills |
| `Skeleton` | `components/Skeleton.tsx` | `index`, `orders`, `delivery`, `vendor` | Pulsing `MenuListSkeleton` and `CardListSkeleton` placeholders |
| `CookieBanner` | `components/CookieBanner.tsx` | `app/_layout.tsx` | Web-only consent bar (`Essential only` / `Accept`) wired to `lib/analytics.ts` |

## Related Notes

- [[Home]]
- [[Screens & Routing]]
- [[Design System]]
- [[Domain Logic & Tests]]
