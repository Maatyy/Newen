-- ============================================================
-- Newen · Panel de administración (se puede correr más de una vez)
-- Pega todo en Supabase → SQL Editor → Run
-- ============================================================

-- 1) Columnas que solo cambia el servidor (panel de admin)
alter table public.perfiles add column if not exists xp_extra integer not null default 0;
alter table public.perfiles add column if not exists baneado  boolean not null default false;
alter table public.publico  add column if not exists oculto   boolean not null default false;
revoke update (xp_extra, baneado) on public.perfiles from authenticated, anon;

-- 2) Qué usa la gente: registro anónimo de toques (sin datos personales)
create table if not exists public.eventos (
  id      bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  anon_id text check (anon_id is null or char_length(anon_id) <= 40),
  evento  text not null check (evento ~ '^[a-z0-9_:.-]{2,48}$'),
  creado  timestamptz not null default now()
);
create index if not exists eventos_creado on public.eventos (creado desc);
alter table public.eventos enable row level security;
drop policy if exists "Registrar mis eventos" on public.eventos;
create policy "Registrar mis eventos" on public.eventos for insert to anon, authenticated
  with check ((user_id is null or user_id = auth.uid()) and creado > now() - interval '5 minutes');
grant insert on public.eventos to anon, authenticated;
-- Nadie lee los eventos desde el navegador: solo el panel de admin, a través del servidor.

-- 3) Resumen para el panel (solo lo puede llamar el servidor con la llave secreta)
create or replace function public.admin_resumen(dias integer default 7)
returns json language sql security definer set search_path = public as $$
  with ev as (select * from public.eventos where creado > now() - make_interval(days => greatest(1, least(dias, 365))))
  select json_build_object(
    'usuarios',        (select count(*) from auth.users),
    'nuevos',          (select count(*) from auth.users where created_at > now() - make_interval(days => greatest(1, least(dias, 365)))),
    'pro',             (select count(*) from public.perfiles where plan = 'pro' and (pro_hasta is null or pro_hasta > now())),
    'pro_beta',        (select count(*) from public.perfiles where plan = 'pro_beta'),
    'baneados',        (select count(*) from public.perfiles where baneado),
    'activos_24h',     (select count(distinct coalesce(user_id::text, anon_id)) from public.eventos where creado > now() - interval '24 hours'),
    'activos_periodo', (select count(distinct coalesce(user_id::text, anon_id)) from ev),
    'toques',          (select count(*) from ev),
    'top', (select coalesce(json_agg(t), '[]'::json) from (
              select evento, count(*) as n, count(distinct coalesce(user_id::text, anon_id)) as personas
              from ev group by evento order by n desc limit 25) t),
    'por_dia', (select coalesce(json_agg(t order by t.dia), '[]'::json) from (
              select (creado at time zone 'America/Santiago')::date as dia, count(*) as n,
                     count(distinct coalesce(user_id::text, anon_id)) as personas
              from ev group by 1) t)
  );
$$;

create or replace function public.admin_usuarios(q text default '', lim integer default 30)
returns json language sql security definer set search_path = public as $$
  select coalesce(json_agg(t), '[]'::json) from (
    select u.id, u.email, u.created_at as creada, u.last_sign_in_at as ultimo_ingreso,
           p.usuario, p.nombre, p.nivel, p.xp,
           coalesce(pf.plan, 'gratis') as plan, pf.pro_hasta,
           coalesce(pf.xp_extra, 0) as xp_extra, coalesce(pf.baneado, false) as baneado,
           (select count(*) from public.amistades a where a.estado = 'aceptada' and (a.de = u.id or a.para = u.id)) as amigos
    from auth.users u
    left join public.publico  p  on p.user_id  = u.id
    left join public.perfiles pf on pf.user_id = u.id
    where coalesce(q, '') = ''
       or u.email ilike '%' || q || '%' or p.usuario ilike '%' || q || '%' or p.nombre ilike '%' || q || '%'
    order by u.created_at desc
    limit greatest(1, least(lim, 100))
  ) t;
$$;

create or replace function public.admin_amigos(uid uuid)
returns json language sql security definer set search_path = public as $$
  select coalesce(json_agg(t order by t.usuario), '[]'::json) from (
    select p.user_id as id, p.usuario, p.nombre, p.nivel,
           (select email from auth.users where id = p.user_id) as email
    from public.amistades a
    join public.publico p on p.user_id = case when a.de = uid then a.para else a.de end
    where a.estado = 'aceptada' and (a.de = uid or a.para = uid)
  ) t;
$$;

revoke all on function public.admin_resumen(integer)        from public, anon, authenticated;
revoke all on function public.admin_usuarios(text, integer) from public, anon, authenticated;
grant execute on function public.admin_resumen(integer)        to service_role;
grant execute on function public.admin_usuarios(text, integer) to service_role;
revoke all on function public.admin_amigos(uuid) from public, anon, authenticated;
grant execute on function public.admin_amigos(uuid) to service_role;
