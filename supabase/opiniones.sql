-- =====================================================================
-- Newen · Opiniones de los usuarios (estrellas + comentario)
-- Cualquiera puede enviar una, con o sin cuenta. Nadie puede leerlas desde la app:
-- solo tu panel de admin, que usa la llave secreta del servidor.
-- No borra ni cambia datos. Se puede correr más de una vez.
-- =====================================================================
create table if not exists public.opiniones (
  id        bigint generated always as identity primary key,
  user_id   uuid default auth.uid() references auth.users(id) on delete set null,
  estrellas smallint not null check (estrellas between 1 and 5),
  texto     text not null default '' check (char_length(texto) <= 1000),
  donde     text not null default '' check (char_length(donde) <= 30),
  version   text not null default '' check (char_length(version) <= 20),
  creada    timestamptz not null default now()
);

alter table public.opiniones enable row level security;
revoke all on public.opiniones from anon, authenticated;
grant insert (estrellas, texto, donde, version) on public.opiniones to anon, authenticated;

drop policy if exists opiniones_enviar on public.opiniones;
create policy opiniones_enviar on public.opiniones for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

create index if not exists opiniones_creada on public.opiniones (creada desc);

-- Total y promedio para el panel de admin (solo el servidor)
create or replace function public.opiniones_resumen()
returns json language sql security definer set search_path = public as $$
  select json_build_object('total', count(*), 'promedio', coalesce(round(avg(estrellas)::numeric, 2), 0))
  from public.opiniones;
$$;
revoke all on function public.opiniones_resumen() from public, anon, authenticated;
