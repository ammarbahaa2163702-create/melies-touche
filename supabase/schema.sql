-- Mélie's Touche — Supabase Database Schema & RLS Policies
-- Run this script in the Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name_ar text not null,
  name_en text not null,
  slug text unique not null,
  image text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name_ar text not null,
  name_en text not null,
  slug text unique not null,
  description_ar text not null default '',
  description_en text not null default '',
  base_price numeric(10,2),
  badges text[] not null default '{}',
  is_featured boolean not null default false,
  is_active boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. Product Images
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  sort_order int not null default 0,
  is_primary boolean not null default false
);

-- 4. Product Sizes
create table if not exists public.product_sizes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size_value numeric(10,2) not null,
  unit text not null default 'ml' check (unit in ('ml', 'g')),
  price numeric(10,2) not null,
  is_available boolean not null default true,
  sort_order int not null default 0
);

-- 5. Product Shades
create table if not exists public.product_shades (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name_ar text not null,
  name_en text not null,
  hex text not null default '#E8658F',
  color_family text not null default 'Pinks',
  image_url text,
  is_available boolean not null default true,
  sort_order int not null default 0
);

-- 6. Orders (snapshots items & prices at checkout)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  customer_name text not null,
  phone text not null,
  governorate text not null,
  address text not null,
  notes text not null default '',
  items jsonb not null default '[]'::jsonb,
  total numeric(10,2) not null,
  status text not null default 'new' check (status in ('new', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- 7. Site Settings (Key / JSONB Value)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Helpful Indexes
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_slug on public.products(slug);
create index if not exists idx_product_images_product on public.product_images(product_id);
create index if not exists idx_product_sizes_product on public.product_sizes(product_id);
create index if not exists idx_product_shades_product on public.product_shades(product_id);
create index if not exists idx_orders_created_at on public.orders(created_at desc);

-- Enable Row Level Security (RLS)
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_sizes enable row level security;
alter table public.product_shades enable row level security;
alter table public.orders enable row level security;
alter table public.site_settings enable row level security;

-- Public Read Policies (Storefront)
drop policy if exists "Public can read active categories" on public.categories;
create policy "Public can read active categories"
  on public.categories for select
  using (is_active = true or auth.role() = 'authenticated');

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
  on public.products for select
  using (is_active = true or auth.role() = 'authenticated');

drop policy if exists "Public can read product images" on public.product_images;
create policy "Public can read product images"
  on public.product_images for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_images.product_id
      and (p.is_active = true or auth.role() = 'authenticated')
    )
  );

drop policy if exists "Public can read product sizes" on public.product_sizes;
create policy "Public can read product sizes"
  on public.product_sizes for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_sizes.product_id
      and (p.is_active = true or auth.role() = 'authenticated')
    )
  );

drop policy if exists "Public can read product shades" on public.product_shades;
create policy "Public can read product shades"
  on public.product_shades for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_shades.product_id
      and (p.is_active = true or auth.role() = 'authenticated')
    )
  );

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

-- Public Order Creation (Checkout via WhatsApp)
drop policy if exists "Public can insert orders" on public.orders;
create policy "Public can insert orders"
  on public.orders for insert
  with check (status = 'new' and total >= 0);

-- Authenticated Admin Full Access (Make sure public signups are disabled in Supabase Auth!)
drop policy if exists "Admin full access categories" on public.categories;
create policy "Admin full access categories"
  on public.categories for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin full access products" on public.products;
create policy "Admin full access products"
  on public.products for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin full access product_images" on public.product_images;
create policy "Admin full access product_images"
  on public.product_images for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin full access product_sizes" on public.product_sizes;
create policy "Admin full access product_sizes"
  on public.product_sizes for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin full access product_shades" on public.product_shades;
create policy "Admin full access product_shades"
  on public.product_shades for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin full access orders" on public.orders;
create policy "Admin full access orders"
  on public.orders for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Admin full access site_settings" on public.site_settings;
create policy "Admin full access site_settings"
  on public.site_settings for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Storage bucket for product, shade, category, and hero WebP images
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  5242880,
  array['image/webp', 'image/png', 'image/jpeg', 'image/gif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view media" on storage.objects;
create policy "Public can view media"
  on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists "Authenticated can upload media" on storage.objects;
create policy "Authenticated can upload media"
  on storage.objects for insert
  with check (bucket_id = 'media' and auth.role() = 'authenticated');

drop policy if exists "Authenticated can update media" on storage.objects;
create policy "Authenticated can update media"
  on storage.objects for update
  using (bucket_id = 'media' and auth.role() = 'authenticated');

drop policy if exists "Authenticated can delete media" on storage.objects;
create policy "Authenticated can delete media"
  on storage.objects for delete
  using (bucket_id = 'media' and auth.role() = 'authenticated');

-- Least-privilege Data API grants (required when auto-grant is disabled on new Supabase projects)
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.product_images, public.product_sizes, public.product_shades, public.site_settings to anon;
grant insert on public.orders to anon;
grant select, insert, update, delete on public.categories, public.products, public.product_images, public.product_sizes, public.product_shades, public.orders, public.site_settings to authenticated;
