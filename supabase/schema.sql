-- Malva Sweets & Bakers - Supabase Database Schema & Storage Policies
-- Run this script in the Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)

create extension if not exists pgcrypto;

-- 1. Categories Table
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Products Table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  price integer not null check (price >= 0),
  unit text not null default 'piece' check (unit in ('per kg', 'per lb', 'per box', 'piece')),
  description text default '',
  image_url text,
  in_stock boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. Orders Table (Sequential identity ID starting at 1001)
create table if not exists public.orders (
  id bigint generated always as identity (start with 1001) primary key,
  customer_name text not null,
  customer_phone text not null,
  delivery_address text not null,
  notes text default '',
  items jsonb not null,
  subtotal integer not null default 0,
  delivery_fee integer not null default 0,
  total integer not null default 0,
  status text not null default 'whatsapp_initiated' check (status in ('whatsapp_initiated', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_categories_sort_order on public.categories (sort_order);
create index if not exists idx_products_category_id on public.products (category_id);
create index if not exists idx_products_featured_stock on public.products (is_featured, in_stock);
create index if not exists idx_orders_created_at on public.orders (created_at desc);

-- Grant table & schema privileges (required on newer Supabase projects alongside RLS)
grant usage on schema public to anon, authenticated;
grant select on table public.categories to anon;
grant select on table public.products to anon;
grant insert on table public.orders to anon;
grant all on table public.categories to authenticated;
grant all on table public.products to authenticated;
grant all on table public.orders to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- Enable Row Level Security (RLS)
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

-- Categories Policies
drop policy if exists "Public can view active categories" on public.categories;
create policy "Public can view active categories"
  on public.categories for select
  to anon
  using (is_active = true);

drop policy if exists "Authenticated admins have full access to categories" on public.categories;
create policy "Authenticated admins have full access to categories"
  on public.categories for all
  to authenticated
  using (true)
  with check (true);

-- Products Policies
drop policy if exists "Public can view products" on public.products;
create policy "Public can view products"
  on public.products for select
  to anon
  using (true);

drop policy if exists "Authenticated admins have full access to products" on public.products;
create policy "Authenticated admins have full access to products"
  on public.products for all
  to authenticated
  using (true)
  with check (true);

-- Orders Policies (anon can only insert; no public select to protect customer PII)
drop policy if exists "Public can create orders" on public.orders;
create policy "Public can create orders"
  on public.orders for insert
  to anon
  with check (true);

drop policy if exists "Authenticated admins have full access to orders" on public.orders;
create policy "Authenticated admins have full access to orders"
  on public.orders for all
  to authenticated
  using (true)
  with check (true);

-- Secure RPC so storefront checkout receives the generated sequential Order ID (#MSB-1001+)
-- without exposing SELECT access on public.orders to anonymous users.
create or replace function public.create_order(
  p_customer_name text,
  p_customer_phone text,
  p_delivery_address text,
  p_notes text,
  p_items jsonb,
  p_subtotal integer,
  p_delivery_fee integer,
  p_total integer
)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id bigint;
begin
  insert into public.orders (
    customer_name,
    customer_phone,
    delivery_address,
    notes,
    items,
    subtotal,
    delivery_fee,
    total,
    status
  ) values (
    p_customer_name,
    p_customer_phone,
    p_delivery_address,
    coalesce(p_notes, ''),
    p_items,
    p_subtotal,
    p_delivery_fee,
    p_total,
    'whatsapp_initiated'
  )
  returning id into v_order_id;

  return v_order_id;
end;
$$;

grant execute on function public.create_order(text, text, text, text, jsonb, integer, integer, integer) to anon, authenticated;

-- 4. Storage Bucket & Policies for bakery-images
insert into storage.buckets (id, name, public)
values ('bakery-images', 'bakery-images', true)
on conflict (id) do nothing;

drop policy if exists "Public read access for bakery images" on storage.objects;
create policy "Public read access for bakery images"
  on storage.objects for select
  to public
  using (bucket_id = 'bakery-images');

drop policy if exists "Authenticated admins can upload bakery images" on storage.objects;
create policy "Authenticated admins can upload bakery images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'bakery-images');

drop policy if exists "Authenticated admins can update bakery images" on storage.objects;
create policy "Authenticated admins can update bakery images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'bakery-images')
  with check (bucket_id = 'bakery-images');

drop policy if exists "Authenticated admins can delete bakery images" on storage.objects;
create policy "Authenticated admins can delete bakery images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'bakery-images');

-- 5. Idempotent Seed Data for Initial Storefront Catalog
insert into public.categories (name, slug, image_url, sort_order, is_active) values
  ('Cakes', 'cakes', '/images/category-cakes.webp', 1, true),
  ('Biscuits & Cookies', 'biscuits-cookies', '/images/category-cookies.webp', 2, true),
  ('Pastries', 'pastries', '/images/category-pastries.webp', 3, true),
  ('Traditional Sweets', 'traditional-sweets', '/images/category-sweets.webp', 4, true),
  ('Breads & Buns', 'breads-buns', '/images/category-bread.webp', 5, true),
  ('Pizzas', 'pizzas', '/images/category-pizza.webp', 6, true),
  ('Fast Food', 'fast-food', '/images/category-burgers.webp', 7, true),
  ('Donuts', 'donuts', '/images/category-donuts.webp', 8, true),
  ('Baskets', 'baskets', '/images/category-sweets.webp', 9, false),
  ('Premium Biscuits', 'premium-biscuits', '/images/category-cookies.webp', 10, false),
  ('Special Cakes', 'special-cakes', '/images/category-cakes.webp', 11, false)
on conflict (slug) do nothing;

-- Seed sample products if products table is currently empty
insert into public.products (category_id, name, price, unit, description, image_url, in_stock, is_featured)
select c.id, p.name, p.price, p.unit, p.description, p.image_url, p.in_stock, p.is_featured
from (
  values
    ('cakes', 'Fresh Cream Cake', 1200, 'per lb', 'Light vanilla sponge layered with fresh whipped cream.', '/images/category-cakes.webp', true, false),
    ('cakes', 'Pineapple Cake', 1400, 'per lb', 'Classic cream sponge topped with sweet pineapple chunks.', '/images/category-cakes.webp', true, false),
    ('cakes', 'Chocolate Fudge Cake', 1500, 'per lb', 'Made with premium Belgian chocolate and layered with our signature fudge frosting.', '/images/featured-chocolate-cake.webp', true, true),
    ('cakes', 'Dry Cake', 800, 'piece', 'Rich butter tea cake baked golden brown for afternoon tea.', '/images/category-cakes.webp', true, false),
    ('biscuits-cookies', 'Chocolate Chip Cookies', 600, 'per kg', 'Crisp golden cookies loaded with rich chocolate chips.', '/images/category-cookies.webp', true, false),
    ('biscuits-cookies', 'Butter Cookies', 600, 'per kg', 'Melt-in-mouth pure butter bakery cookies.', '/images/category-cookies.webp', true, false),
    ('biscuits-cookies', 'Zeera Biscuits', 500, 'per kg', 'Savory roasted cumin biscuits baked to perfection.', '/images/category-cookies.webp', true, false),
    ('pastries', 'Chocolate Pastry', 150, 'piece', 'Single-serve rich chocolate fudge layered pastry.', '/images/category-pastries.webp', true, false),
    ('pastries', 'Pineapple Pastry', 150, 'piece', 'Soft sponge slice with fresh cream and pineapple.', '/images/category-pastries.webp', true, false),
    ('pastries', 'Cream Roll', 100, 'piece', 'Flaky puff pastry horn filled with sweet vanilla cream.', '/images/category-pastries.webp', true, false),
    ('traditional-sweets', 'Mix Mithai', 1000, 'per kg', 'Assorted handcrafted traditional Pakistani mithai box.', '/images/category-sweets.webp', true, true),
    ('traditional-sweets', 'Gulab Jamun', 900, 'per kg', 'Warm khoya dumplings soaked in rose and cardamom syrup.', '/images/category-sweets.webp', true, false),
    ('traditional-sweets', 'Barfi', 1100, 'per kg', 'Creamy slow-simmered milk fudge garnished with pistachios.', '/images/category-sweets.webp', true, false),
    ('traditional-sweets', 'Cham Cham', 1000, 'per kg', 'Delicate sweet chenna rolls coated with coconut.', '/images/category-sweets.webp', true, false),
    ('traditional-sweets', 'Sohan Halwa', 1200, 'per kg', 'Traditional caramelized halwa studded with almonds and walnuts.', '/images/category-sweets.webp', true, false),
    ('breads-buns', 'White Bread', 120, 'piece', 'Soft daily-baked family sandwich loaf.', '/images/category-bread.webp', true, false),
    ('breads-buns', 'Bran Bread', 150, 'piece', 'Wholesome high-fiber wheat bran loaf.', '/images/category-bread.webp', true, false),
    ('breads-buns', 'Cake Rusk', 700, 'per kg', 'Twice-baked crispy golden tea rusks.', '/images/category-rusks.webp', true, false),
    ('pizzas', 'Chicken Tikka Pizza', 1100, 'piece', 'Spiced chicken tikka, onions, and mozzarella on fresh crust.', '/images/category-pizza.webp', true, false),
    ('pizzas', 'Fajita Pizza', 1100, 'piece', 'Smoky fajita chicken with bell peppers and cheese.', '/images/category-pizza.webp', true, false),
    ('pizzas', 'Malai Boti Pizza', 1200, 'piece', 'Creamy malai boti topping with herbs and melted cheese.', '/images/category-pizza.webp', true, false),
    ('fast-food', 'Zinger Burger', 450, 'piece', 'Crispy spiced chicken fillet with lettuce and mayo.', '/images/category-burgers.webp', true, false),
    ('fast-food', 'Chapli Burger', 400, 'piece', 'Savory spiced chapli patty in a toasted sesame bun.', '/images/category-burgers.webp', true, false),
    ('fast-food', 'Crispy Samosa', 50, 'piece', 'Flaky golden pastry filled with spiced potatoes.', '/images/category-burgers.webp', true, false),
    ('fast-food', 'Chicken Sandwich', 250, 'piece', 'Creamy shredded chicken club sandwich.', '/images/category-bread.webp', true, false),
    ('donuts', 'Chocolate Donut', 180, 'piece', 'Fluffy glazed ring donut dipped in dark chocolate.', '/images/category-donuts.webp', true, false),
    ('donuts', 'Strawberry Donut', 180, 'piece', 'Soft glazed donut topped with strawberry icing.', '/images/category-donuts.webp', true, false),
    ('baskets', 'Premium Sweets Basket', 4500, 'per box', 'Curated festive gift basket of signature sweets and dry fruits.', '/images/category-sweets.webp', true, false),
    ('baskets', 'Mixed Bakery Basket', 3500, 'per box', 'Assorted tea cakes, cookies, and rusks gift hamper.', '/images/category-bread.webp', true, false),
    ('premium-biscuits', 'Assorted Cookies Tin', 1500, 'per box', 'Elegant gift tin of handmade butter and chocolate cookies.', '/images/category-cookies.webp', true, false),
    ('premium-biscuits', 'Royal Butter Cookies Box', 1800, 'per box', 'Signature pure butter cookies packed for gifting.', '/images/category-cookies.webp', true, false),
    ('special-cakes', 'Celebration Chocolate Cake', 2500, 'per box', 'Two-pound decadent celebration chocolate fudge cake.', '/images/featured-chocolate-cake.webp', true, false),
    ('special-cakes', 'Anniversary Pineapple Cake', 2200, 'per box', 'Custom fresh cream pineapple celebration cake.', '/images/category-cakes.webp', true, false)
) as p(category_slug, name, price, unit, description, image_url, in_stock, is_featured)
join public.categories c on c.slug = p.category_slug
where not exists (select 1 from public.products);
