---
title: Hooks & State
tags:
  - cluster/hooks
  - state
updated: 2026-12-31
---

# Hooks & State

React Context providers in `hooks/` mounted at the root of [[Screens & Routing]] (`app/_layout.tsx`).

## `useAuth` (`hooks/useAuth.tsx`)
- Manages Supabase `session`, `profile`, and `loading` state via `supabase.auth.getSession()` and `onAuthStateChange`.
- Loads full profile row via `select('*')` so `last_name`, `first_name`, `middle_initial`, `full_name`, `phone`, and `role` are available everywhere.
- `signUp()` writes both Auth `user_metadata` and upserts `public.profiles` (with automatic fallback to legacy `full_name` if split name columns have not yet been migrated in Supabase).

## `useCart` (`hooks/useCart.tsx`)
- Wraps pure cart operations from [[Domain Logic & Tests]] (`addToCart`, `updateCartQuantity`, `removeFromCart`, `calculateCartTotal`, `countCartItems`).
- Exposes `items`, `count`, `total`, `addItem`, `changeQuantity`, `removeItem`, and `clearCart`.

## Related Notes

- [[Home]]
- [[Screens & Routing]]
- [[Domain Logic & Tests]]
- [[Database & Security]]
