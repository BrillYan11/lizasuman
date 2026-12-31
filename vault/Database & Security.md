---
title: Database & Security
tags:
  - cluster/database
  - supabase
  - security
updated: 2026-12-31
---

# Database & Security

Supabase PostgreSQL schema defined in `supabase/schema.sql` with Row-Level Security (RLS) enforced on all 4 tables.

## Tables

| Table | Key Columns | RLS Rules |
|-------|-------------|-----------|
| `products` | `id`, `name`, `description`, `price`, `stock_quantity`, `image_url` | Public `SELECT`; `vendor` role `ALL` via `public.is_role('vendor')` |
| `profiles` | `id`, `full_name`, `last_name`, `first_name`, `middle_initial`, `phone`, `role` | Users `SELECT`/`INSERT`/`UPDATE` own row (`auth.uid() = id`) |
| `orders` | `id`, `customer_id`, `status`, `total_price`, `delivery_address`, `delivery_lat`, `delivery_lng`, `created_at` | Customer sees own orders; `vendor` & `delivery` see/update orders |
| `order_items` | `id`, `order_id`, `product_id`, `quantity`, `price` | Scoped to parent order visibility; customer inserts for own orders |

## Database Functions & Triggers
- `public.handle_new_user()` (`security definer` trigger on `auth.users` insert) auto-creates `profiles` with `full_name`, `last_name`, `first_name`, `middle_initial`, `phone`, and `role`.
- `public.is_role(target_role)` checks `public.profiles` for RLS policies.

> [!warning] Open Production Gates
> - Run the `ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS ...` migration in Supabase SQL Editor if not yet executed.
> - Re-enable Supabase **Confirm email** with custom SMTP (Resend/Brevo) before public launch.
> - Add `public.orders` to `supabase_realtime` publication for live push updates on `/orders`.

## Related Notes

- [[Home]]
- [[Hooks & State]]
- [[Screens & Routing]]
- [[Deployment & CI]]
