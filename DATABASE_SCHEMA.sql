# SumanExpress Database Schema (Supabase/PostgreSQL)

This schema is designed for your Supabase project. You can copy-paste this into your Supabase Dashboard **SQL Editor** to create your tables.

```sql
-- 1. PRODUCTS TABLE
create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price decimal(10, 2) not null,
  stock_quantity int default 0,
  image_url text
);

-- 2. PROFILES TABLE (Linked to Supabase Auth)
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  phone text,
  role text default 'customer' -- 'customer', 'vendor', 'delivery'
);

-- 3. ORDERS TABLE
create table orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references profiles(id) on delete cascade,
  status text default 'pending', -- 'pending', 'confirmed', 'delivering', 'delivered', 'cancelled'
  total_price decimal(10, 2) not null,
  delivery_address text not null,
  delivery_lat decimal(9, 6),
  delivery_lng decimal(9, 6),
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 4. ORDER ITEMS TABLE
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  product_id uuid references products(id),
  quantity int not null,
  price decimal(10, 2) not null -- Snapshot of price at order time
);

-- ENABLE ROW LEVEL SECURITY (RLS) - IMPORTANT!
alter table products enable row level security;
alter table profiles enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

-- Basic RLS Policies (Update these for your specific needs)
create policy "Public products are viewable by everyone" on products for select using (true);
create policy "Users can view their own profile" on profiles for select using (auth.uid() = id);
create policy "Users can view their own orders" on orders for select using (auth.uid() = customer_id);
```

## How to Apply:
1.  Log in to your [Supabase Dashboard](https://app.supabase.com/).
2.  Open the **SQL Editor** in the left sidebar.
3.  Paste the code above and click **Run**.
4.  **Important:** After creating the tables, ensure you set up the **Row Level Security (RLS)** policies properly so that only authorized users can read/write their specific order data.

## Schema Highlights:
*   **Decoupled Price:** The `order_items` table stores the `price` at the time of the order. This is crucial because your product prices might change later, but you need to retain the historical record of what the customer paid.
*   **Scalability:** The `delivery_lat` and `delivery_lng` fields are ready for Google Maps integration to visualize delivery locations.
*   **Auth Integration:** The `profiles` table is automatically linked to Supabase's built-in `auth.users` table.
