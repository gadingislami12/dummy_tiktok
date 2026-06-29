-- Create products table
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10, 2) not null default 0.00,
  stock integer not null default 0,
  image_url text not null,
  created_at timestamptz not null default now()
);

-- Create posts table
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  caption text not null,
  media_url text not null,
  author text not null,
  likes_count integer not null default 0,
  linked_product_id uuid references public.products(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table public.products enable row level security;
alter table public.posts enable row level security;

-- Policies for products table
create policy "Allow public read access to products"
  on public.products for select
  using (true);

create policy "Allow authenticated insert access to products"
  on public.products for insert
  with check (auth.role() = 'authenticated');

create policy "Allow authenticated update access to products"
  on public.products for update
  with check (auth.role() = 'authenticated');

create policy "Allow authenticated delete access to products"
  on public.products for delete
  using (auth.role() = 'authenticated');

-- Policies for posts table
create policy "Allow public read access to posts"
  on public.posts for select
  using (true);

create policy "Allow authenticated insert access to posts"
  on public.posts for insert
  with check (auth.role() = 'authenticated');

create policy "Allow authenticated update access to posts"
  on public.posts for update
  with check (auth.role() = 'authenticated');

create policy "Allow authenticated delete access to posts"
  on public.posts for delete
  using (auth.role() = 'authenticated');

-- RPC functions to increment and decrement likes safely (bypasses update policy RLS for anon)
create or replace function public.increment_likes(post_id uuid)
returns void
language plpgsql
security definer
as $$
begin
  update public.posts
  set likes_count = likes_count + 1
  where id = post_id;
end;
$$;

create or replace function public.decrement_likes(post_id uuid)
returns void
language plpgsql
security definer
as $$
begin
  update public.posts
  set likes_count = greatest(0, likes_count - 1)
  where id = post_id;
end;
$$;

-- Create Storage Buckets (if storage schema exists)
-- Note: In Supabase, bucket creation can be managed in dashboard or SQL
insert into storage.buckets (id, name, public)
values ('post-media', 'post-media', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Enable storage policies (Allow public reading, authenticated write)
create policy "Allow public read from post-media"
  on storage.objects for select
  using (bucket_id = 'post-media');

create policy "Allow authenticated upload to post-media"
  on storage.objects for insert
  with check (bucket_id = 'post-media' and auth.role() = 'authenticated');

create policy "Allow authenticated update to post-media"
  on storage.objects for update
  with check (bucket_id = 'post-media' and auth.role() = 'authenticated');

create policy "Allow authenticated delete from post-media"
  on storage.objects for delete
  using (bucket_id = 'post-media' and auth.role() = 'authenticated');

create policy "Allow public read from product-images"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "Allow authenticated upload to product-images"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and auth.role() = 'authenticated');

create policy "Allow authenticated update to product-images"
  on storage.objects for update
  with check (bucket_id = 'product-images' and auth.role() = 'authenticated');

create policy "Allow authenticated delete from product-images"
  on storage.objects for delete
  using (bucket_id = 'product-images' and auth.role() = 'authenticated');
