---
title: Domain Logic & Tests
tags:
  - cluster/domain
  - testing
updated: 2026-12-31
---

# Domain Logic & Tests

Pure TypeScript business logic in `lib/` verified by Node's built-in test runner (`npm test` → `node --test tests/*.test.mts`).

## Modules

- **`lib/orderLogic.ts`**
  - Cart: `addToCart`, `updateCartQuantity`, `removeFromCart`, `calculateCartTotal`, `countCartItems`
  - Naming & Phone: `formatFullName`, `extractPhPhoneDigits`, `formatPhPhone`, `isValidPhPhone` (`^\+639\d{9}$`)
  - Validation: `validateDeliveryDetails`, `validateAuthInput` (including confirm password), `validateProductInput`
  - Guardrails: `checkSpamGuard` (honeypot + cooldown), `getStaffNavAccess(role)`, `nextOrderStatus`, `buildOrderPayload`
- **`lib/supabase.ts`** — SSR-safe Supabase client (`noopStorage` when `window` is undefined) + `DEMO_PRODUCTS` fallback.
- **`lib/analytics.ts`** — Consent-gated Plausible loader (`EXPO_PUBLIC_PLAUSIBLE_DOMAIN`) + `trackEvent`.
- **`lib/types.ts`** — Domain interfaces (`Product`, `Profile`, `CartItem`, `DeliveryDetails`, `OrderRecord`, `OrderItemRecord`).

## Test Coverage (`tests/orderLogic.test.mts`)

> [!success] 6/6 Passing Suites
> 1. Cart add, stock cap, quantity update, and removal
> 2. Zero-stock product ignored on add
> 3. Delivery validation (`+639` + 9 digits, GPS bounds) and order payload snapshot
> 4. Order status progression (`pending` → `confirmed` → `delivering` → `delivered`)
> 5. Auth (`formatFullName`, `+639`, confirm password), product, and spam guard validation
> 6. Staff navigation gating (`null` / `customer` / `delivery` / `vendor`)

## Related Notes

- [[Home]]
- [[Hooks & State]]
- [[Screens & Routing]]
- [[Deployment & CI]]
