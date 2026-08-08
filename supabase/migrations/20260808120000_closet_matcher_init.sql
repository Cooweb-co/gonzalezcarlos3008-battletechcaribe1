-- Closet Matcher: prendas, outfits favoritos y bucket de imágenes.
create extension if not exists pgcrypto;

create table if not exists garments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('superior', 'inferior', 'calzado')),
  color text,
  season text not null default 'todas' check (season in ('todas', 'verano', 'invierno', 'primavera', 'otono')),
  image_url text not null,
  image_path text,
  created_at timestamptz not null default now()
);

create index if not exists idx_garments_category on garments(category);

create table if not exists favorite_outfits (
  id uuid primary key default gen_random_uuid(),
  top_id uuid not null references garments(id) on delete cascade,
  bottom_id uuid not null references garments(id) on delete cascade,
  shoes_id uuid not null references garments(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table garments enable row level security;
alter table favorite_outfits enable row level security;

-- App de un solo usuario sin autenticación (fuera del alcance del reto):
-- se habilita acceso público explícito en vez de dejar las tablas sin RLS.
-- Con autenticación futura, reemplazar por políticas basadas en auth.uid().
create policy "garments_public_select" on garments for select using (true);
create policy "garments_public_insert" on garments for insert with check (true);
create policy "garments_public_delete" on garments for delete using (true);

create policy "favorites_public_select" on favorite_outfits for select using (true);
create policy "favorites_public_insert" on favorite_outfits for insert with check (true);
create policy "favorites_public_delete" on favorite_outfits for delete using (true);

-- Bucket público para las imágenes de las prendas.
insert into storage.buckets (id, name, public)
values ('garments', 'garments', true)
on conflict (id) do nothing;

create policy "garments_bucket_public_read" on storage.objects
  for select using (bucket_id = 'garments');
create policy "garments_bucket_public_insert" on storage.objects
  for insert with check (bucket_id = 'garments');
create policy "garments_bucket_public_delete" on storage.objects
  for delete using (bucket_id = 'garments');
