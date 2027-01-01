-- SumanExpress Database Schema (Supabase / PostgreSQL)
-- Run in Supabase Dashboard -> SQL Editor

-- 1. PRODUCTS TABLE
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price decimal(10, 2) not null,
  stock_quantity int default 0,
  image_url text
);

-- 2. PROFILES TABLE (Linked to Supabase Auth)
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  last_name text,
  first_name text,
  middle_initial text,
  phone text,
  role text default 'customer' check (role in ('customer', 'vendor', 'delivery'))
);

alter table profiles add column if not exists last_name text;
alter table profiles add column if not exists first_name text;
alter table profiles add column if not exists middle_initial text;

-- 3. ORDERS TABLE
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references profiles(id) on delete cascade,
  status text default 'pending' check (status in ('pending', 'confirmed', 'delivering', 'delivered', 'cancelled')),
  total_price decimal(10, 2) not null,
  delivery_address text not null,
  delivery_lat decimal(9, 6),
  delivery_lng decimal(9, 6),
  rider_lat decimal(9, 6),
  rider_lng decimal(9, 6),
  rider_updated_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

alter table orders add column if not exists rider_lat decimal(9, 6);
alter table orders add column if not exists rider_lng decimal(9, 6);
alter table orders add column if not exists rider_updated_at timestamp with time zone;

-- 4. ORDER ITEMS TABLE
create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  product_id uuid references products(id),
  quantity int not null check (quantity > 0),
  price decimal(10, 2) not null
);

-- AUTO-CREATE PROFILE ON SIGN UP
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, last_name, first_name, middle_initial, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'last_name', ''),
    coalesce(new.raw_user_meta_data->>'first_name', ''),
    coalesce(new.raw_user_meta_data->>'middle_initial', ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    coalesce(new.raw_user_meta_data->>'role', 'customer')
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- HELPER TO CHECK STAFF ROLE
create or replace function public.is_role(target_role text)
returns boolean as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = target_role
  );
$$ language sql security definer stable;

-- ENABLE ROW LEVEL SECURITY (RLS)
alter table products enable row level security;
alter table profiles enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

-- TABLE GRANTS FOR SUPABASE API ROLES (RLS still enforces row access)
grant usage on schema public to anon, authenticated;
grant select on table products to anon, authenticated;
grant insert, update, delete on table products to authenticated;
grant select, insert, update on table profiles, orders, order_items to authenticated;

-- PRODUCTS POLICIES
create policy "Public products are viewable by everyone"
  on products for select using (true);
create policy "Vendors can manage products"
  on products for all using (public.is_role('vendor')) with check (public.is_role('vendor'));

-- PROFILES POLICIES
create policy "Users can view own profile"
  on profiles for select using (auth.uid() = id);
create policy "Users can insert own profile"
  on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

-- ORDERS POLICIES
create policy "Customers view own orders"
  on orders for select using (auth.uid() = customer_id or public.is_role('vendor') or public.is_role('delivery'));
create policy "Customers create own orders"
  on orders for insert with check (auth.uid() = customer_id);
create policy "Staff update orders"
  on orders for update using (public.is_role('vendor') or public.is_role('delivery'));

-- ORDER ITEMS POLICIES
create policy "Users view accessible order items"
  on order_items for select using (
    exists (
      select 1 from orders o
      where o.id = order_items.order_id
        and (o.customer_id = auth.uid() or public.is_role('vendor') or public.is_role('delivery'))
    )
  );
create policy "Customers insert items for own orders"
  on order_items for insert with check (
    exists (
      select 1 from orders o
      where o.id = order_items.order_id and o.customer_id = auth.uid()
    )
  );

-- SEED INITIAL SUMAN CATALOG (idempotent)
insert into products (name, description, price, stock_quantity)
select * from (values
  ('Plain Suman sa Lihiya', 'Classic glutinous rice wrapped in banana leaf, served with muscovado sugar.', 65.00, 40),
  ('Ube Suman', 'Purple yam infused sticky rice cake with rich creamy aroma.', 85.00, 25),
  ('Suman Moron', 'Leyte-style chocolate and vanilla swirled glutinous rice suman.', 95.00, 30),
  ('Suman sa Ibos', 'Young coconut leaf wrapped malagkit cooked in fresh coconut milk.', 75.00, 35),
  ('Latik Suman Special', 'Warm suman topped with toasted coconut curds and caramelized latik sauce.', 110.00, 20)
) as seed(name, description, price, stock_quantity)
where not exists (select 1 from products limit 1);
