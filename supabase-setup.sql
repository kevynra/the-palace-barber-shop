-- Ejecuta este SQL una sola vez en Supabase -> SQL Editor
-- Crea la tabla donde se guarda el contenido editable de la barbería.

create table if not exists public.site_config (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_config enable row level security;

-- Cualquier visitante puede leer la página pública
drop policy if exists "Lectura publica de site_config" on public.site_config;
create policy "Lectura publica de site_config"
  on public.site_config
  for select
  to anon, authenticated
  using (true);

-- Solo usuarios autenticados (el propietario o tú) pueden guardar cambios
drop policy if exists "Solo autenticados actualizan site_config" on public.site_config;
create policy "Solo autenticados actualizan site_config"
  on public.site_config
  for insert
  to authenticated
  with check (true);

drop policy if exists "Solo autenticados editan site_config" on public.site_config;
create policy "Solo autenticados editan site_config"
  on public.site_config
  for update
  to authenticated
  using (true)
  with check (true);
