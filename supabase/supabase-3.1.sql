-- =====================================================================
-- Newen 3.1 · Perfiles públicos con nivel, avatar y chapitas + contador de amigos
-- No borra ni cambia datos. Se puede correr más de una vez.
-- =====================================================================
alter table public.publico
  add column if not exists avatar      text        not null default '🌱',
  add column if not exists titulo      text        not null default 'Semilla',
  add column if not exists nivel       smallint    not null default 1,
  add column if not exists xp          integer     not null default 0,
  add column if not exists racha       smallint    not null default 0,
  add column if not exists chapitas    jsonb       not null default '{}'::jsonb,
  add column if not exists actualizado timestamptz not null default now();

alter table public.publico drop constraint if exists publico_nivel_valido;
alter table public.publico add constraint publico_nivel_valido check (
  nivel between 1 and 10 and xp >= 0 and racha between 0 and 1000
  and char_length(avatar) <= 8 and char_length(titulo) <= 30
  and jsonb_typeof(chapitas) = 'object' and pg_column_size(chapitas) < 4000
);

grant update (usuario, nombre, avatar, titulo, nivel, xp, racha, chapitas, actualizado)
  on public.publico to authenticated;

create or replace function public.num_amigos(otro uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.amistades
  where estado = 'aceptada' and (de = otro or para = otro);
$$;
revoke all on function public.num_amigos(uuid) from public, anon;
grant execute on function public.num_amigos(uuid) to authenticated;
