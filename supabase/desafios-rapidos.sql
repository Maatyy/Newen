-- =====================================================================
-- Newen · Desafíos rápidos (1 hora) entre cualquier usuario de Newen
-- El desafío viaja de verdad: el rival lo recibe, lo acepta y la hora
-- parte desde ese momento. Cada uno solo puede anotar su propia marca.
-- No borra ni cambia datos. Se puede correr más de una vez.
-- =====================================================================

-- "Buscar en Newen": cuándo empezó a buscar rival. Solo quien está buscando (últimos 10 min)
-- puede recibir desafíos rápidos de personas que no son sus amigos. Los amigos siempre pueden.
alter table public.publico
  add column if not exists busca_rapido timestamptz;
grant update (busca_rapido) on public.publico to authenticated;

create table if not exists public.desafios_rapidos (
  id       bigint generated always as identity primary key,
  de       uuid not null default auth.uid() references auth.users(id) on delete cascade,
  para     uuid not null references auth.users(id) on delete cascade,
  k        text not null check (char_length(k) <= 20),
  t        text not null check (char_length(t) <= 60),
  ic       text not null default '⚡' check (char_length(ic) <= 8),
  sp       text not null check (sp in ('gym','running','ciclismo','padel','futbol','basquet','tenis')),
  modo     text not null check (modo in ('suma','max','min','meta')),
  unit     text not null default '' check (char_length(unit) <= 15),
  estado   text not null default 'pendiente' check (estado in ('pendiente','activo','rechazado')),
  creado   timestamptz not null default now(),
  ini      timestamptz,
  fin      timestamptz,
  val_de   numeric not null default 0 check (val_de >= 0 and val_de < 100000),
  val_para numeric not null default 0 check (val_para >= 0 and val_para < 100000),
  check (de <> para)
);

alter table public.desafios_rapidos enable row level security;
revoke all on public.desafios_rapidos from anon, authenticated;
grant select on public.desafios_rapidos to authenticated;

-- Solo los dos participantes ven el desafío. Crear, aceptar y anotar es por las funciones de abajo.
drop policy if exists dr_ver on public.desafios_rapidos;
create policy dr_ver on public.desafios_rapidos for select to authenticated
  using (auth.uid() = de or auth.uid() = para);

create index if not exists dr_de   on public.desafios_rapidos (de, creado desc);
create index if not exists dr_para on public.desafios_rapidos (para, creado desc);

-- Crear: a un amigo, o a alguien que esté buscando en Newen. Máximo 10 invitaciones por hora para evitar spam.
create or replace function public.ds_rapido_crear(para_usuario text, k text, t text, ic text, sp text, modo text, unit text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); otro uuid; busca timestamptz; amigos boolean; nuevo bigint;
begin
  if yo is null then raise exception 'sin-sesion'; end if;
  select p.user_id, p.busca_rapido into otro, busca from public.publico p
    where lower(p.usuario) = lower(ltrim(para_usuario,'@')) limit 1;
  if otro is null then raise exception 'no-existe'; end if;
  if otro = yo then raise exception 'eres-tu'; end if;
  select exists(select 1 from public.amistades a where a.estado = 'aceptada'
    and ((a.de = yo and a.para = otro) or (a.de = otro and a.para = yo))) into amigos;
  if not amigos and (busca is null or busca < now() - interval '10 minutes') then raise exception 'no-busca'; end if;
  if (select count(*) from public.desafios_rapidos d where d.de = yo and d.creado > now() - interval '1 hour') >= 10
    then raise exception 'muchos'; end if;
  if exists(select 1 from public.desafios_rapidos d where d.de = yo and d.para = otro and d.estado = 'pendiente'
    and d.creado > now() - interval '1 hour') then raise exception 'ya-enviado'; end if;
  insert into public.desafios_rapidos (de, para, k, t, ic, sp, modo, unit)
    values (yo, otro, k, t, coalesce(ic,'⚡'), sp, modo, coalesce(unit,'')) returning id into nuevo;
  return nuevo;
end $$;

-- Aceptar o rechazar (solo quien lo recibe, y la invitación vence en 1 hora)
create or replace function public.ds_rapido_responder(did bigint, ok boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if ok then
    update public.desafios_rapidos set estado = 'activo', ini = now(), fin = now() + interval '1 hour'
      where id = did and para = auth.uid() and estado = 'pendiente' and creado > now() - interval '1 hour';
  else
    update public.desafios_rapidos set estado = 'rechazado'
      where id = did and para = auth.uid() and estado = 'pendiente';
  end if;
end $$;

-- Anotar mi marca (solo la mía, y solo mientras corre la hora)
create or replace function public.ds_rapido_anotar(did bigint, valor numeric)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if valor is null or valor < 0 or valor >= 100000 then raise exception 'valor'; end if;
  update public.desafios_rapidos set
      val_de   = case when de   = auth.uid() then valor else val_de end,
      val_para = case when para = auth.uid() then valor else val_para end
    where id = did and estado = 'activo' and now() < fin and auth.uid() in (de, para);
end $$;

-- Mis desafíos rápidos de las últimas 24 horas, con el @ y nombre del rival
create or replace function public.ds_rapido_mios()
returns table (id bigint, soy_de boolean, otro_usuario text, otro_nombre text, k text, t text, ic text, sp text,
  modo text, unit text, estado text, creado timestamptz, ini timestamptz, fin timestamptz, mio numeric, suyo numeric)
language sql stable security definer set search_path = '' as $$
  select d.id, d.de = auth.uid(), p.usuario, p.nombre, d.k, d.t, d.ic, d.sp, d.modo, d.unit, d.estado, d.creado, d.ini, d.fin,
    case when d.de = auth.uid() then d.val_de else d.val_para end,
    case when d.de = auth.uid() then d.val_para else d.val_de end
  from public.desafios_rapidos d
  join public.publico p on p.user_id = case when d.de = auth.uid() then d.para else d.de end
  where auth.uid() in (d.de, d.para) and d.creado > now() - interval '24 hours'
  order by d.creado desc limit 50;
$$;

revoke all on function public.ds_rapido_crear(text,text,text,text,text,text,text) from public, anon;
revoke all on function public.ds_rapido_responder(bigint,boolean) from public, anon;
revoke all on function public.ds_rapido_anotar(bigint,numeric) from public, anon;
revoke all on function public.ds_rapido_mios() from public, anon;
grant execute on function public.ds_rapido_crear(text,text,text,text,text,text,text) to authenticated;
grant execute on function public.ds_rapido_responder(bigint,boolean) to authenticated;
grant execute on function public.ds_rapido_anotar(bigint,numeric) to authenticated;
grant execute on function public.ds_rapido_mios() to authenticated;

-- Para que el desafío llegue al instante (tiempo real)
do $$ begin
  alter publication supabase_realtime add table public.desafios_rapidos;
exception when duplicate_object then null; when undefined_object then null; end $$;
