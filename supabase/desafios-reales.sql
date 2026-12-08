-- =====================================================================
-- Newen · Desafíos reales (rápidos de 1 hora y normales de varios días)
-- Requiere haber corrido antes supabase/desafios-rapidos.sql.
-- · Los desafíos normales (entre amigos) ahora también le llegan al rival.
-- · Topes realistas para las marcas (nadie puede anotar 999 flexiones).
-- · Historial de 7 días.
-- · "En línea" privado: solo tus amigos ven si estás conectado.
-- No borra ni cambia datos. Se puede correr más de una vez.
-- =====================================================================

alter table public.desafios_rapidos
  add column if not exists horas smallint not null default 1,
  add column if not exists meta  numeric;
alter table public.desafios_rapidos drop constraint if exists desafios_rapidos_modo_check;
alter table public.desafios_rapidos drop constraint if exists dr_modo_valido;
alter table public.desafios_rapidos add constraint dr_modo_valido
  check (modo in ('suma','max','min','meta','dias','metaDias','rango'));
alter table public.desafios_rapidos drop constraint if exists dr_horas_valida;
alter table public.desafios_rapidos add constraint dr_horas_valida check (horas between 1 and 24*21);

-- Tope (o piso, en las carreras por tiempo) de cada reto. Los que no están aquí no llevan marca escrita
-- (se cuentan solos con tus entrenos o tu rango).
create or replace function public.ds_tope(k text) returns numeric[]
language sql immutable set search_path = '' as $$
  select case k
    -- rápidos (1 hora)
    when 'qflex' then array[0,3000] when 'qsent' then array[0,3000] when 'qplan' then array[0,1800]
    when 'qseries' then array[0,80] when 'qrunkm' then array[0,25] when 'qrun1k' then array[2,30]
    when 'qrun3k' then array[7,60] when 'qbikekm' then array[0,70] when 'qbikedes' then array[0,2500]
    when 'qpadban' then array[0,300] when 'qpadvol' then array[0,500] when 'qdomin' then array[0,3000]
    when 'qgoles' then array[0,20] when 'qtriples' then array[0,20] when 'qlibres' then array[0,30]
    when 'qpelo' then array[0,1500] when 'qsaque' then array[0,20]
    -- normales (varios días; los de suma son el total acumulado)
    when 'prsq' then array[0,60] when 'prbp' then array[0,40] when 'prdl' then array[0,60] when 'series' then array[0,300]
    when 'run30' then array[0,300] when 'runsem' then array[0,300] when 'run5k' then array[12.5,90] when 'run10k' then array[26,180]
    when 'bike100' then array[0,1500] when 'bikesem' then array[0,1500] when 'bikedes' then array[0,30000]
    when 'padwin' then array[0,60] when 'padjug' then array[0,60] when 'padban' then array[0,300]
    when 'goles' then array[0,200] when 'futjug' then array[0,60] when 'domin' then array[0,3000]
    when 'triples' then array[0,20] when 'libres' then array[0,2000]
    when 'tenwin' then array[0,60] when 'aces' then array[0,40] when 'peloteo' then array[0,1500]
    else array[0,100000] end;
$$;

-- Crear (rápido o normal). Rápido: a un amigo o a alguien que busca en Newen. Normal: solo amigos.
create or replace function public.ds_crear(para_usuario text, k text, t text, ic text, sp text, modo text, unit text,
  meta numeric default null, horas integer default 1)
returns bigint language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); otro uuid; busca timestamptz; amigos boolean; nuevo bigint;
begin
  if yo is null then raise exception 'sin-sesion'; end if;
  if horas is null or horas < 1 or horas > 24*21 then raise exception 'horas'; end if;
  select p.user_id, p.busca_rapido into otro, busca from public.publico p
    where lower(p.usuario) = lower(ltrim(para_usuario,'@')) limit 1;
  if otro is null then raise exception 'no-existe'; end if;
  if otro = yo then raise exception 'eres-tu'; end if;
  select exists(select 1 from public.amistades a where a.estado = 'aceptada'
    and ((a.de = yo and a.para = otro) or (a.de = otro and a.para = yo))) into amigos;
  if not amigos and horas > 1 then raise exception 'solo-amigos'; end if;
  if not amigos and (busca is null or busca < now() - interval '10 minutes') then raise exception 'no-busca'; end if;
  if (select count(*) from public.desafios_rapidos d where d.de = yo and d.creado > now() - interval '1 hour') >= 10
    then raise exception 'muchos'; end if;
  if exists(select 1 from public.desafios_rapidos d where d.de = yo and d.para = otro and d.estado = 'pendiente'
    and d.k = ds_crear.k and d.creado > now() - interval '2 days') then raise exception 'ya-enviado'; end if;
  insert into public.desafios_rapidos (de, para, k, t, ic, sp, modo, unit, meta, horas)
    values (yo, otro, k, t, coalesce(ic,'⚡'), sp, modo, coalesce(unit,''), meta, horas) returning id into nuevo;
  return nuevo;
end $$;

-- La versión anterior (rápido de 1 hora) sigue funcionando
create or replace function public.ds_rapido_crear(para_usuario text, k text, t text, ic text, sp text, modo text, unit text)
returns bigint language sql security definer set search_path = '' as $$
  select public.ds_crear(para_usuario, k, t, ic, sp, modo, unit, null, 1);
$$;

-- Aceptar o rechazar. La invitación vence: 1 hora (rápido) o 2 días (normal).
create or replace function public.ds_rapido_responder(did bigint, ok boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if ok then
    update public.desafios_rapidos set estado = 'activo', ini = now(), fin = now() + make_interval(hours => horas)
      where id = did and para = auth.uid() and estado = 'pendiente'
        and creado > now() - case when horas = 1 then interval '1 hour' else interval '2 days' end;
  else
    update public.desafios_rapidos set estado = 'rechazado'
      where id = did and para = auth.uid() and estado = 'pendiente';
  end if;
end $$;

-- Anotar mi marca: solo la mía, solo mientras corre, y dentro del tope del reto
create or replace function public.ds_rapido_anotar(did bigint, valor numeric)
returns void language plpgsql security definer set search_path = '' as $$
declare d public.desafios_rapidos; lim numeric[];
begin
  select * into d from public.desafios_rapidos x where x.id = did and auth.uid() in (x.de, x.para);
  if d.id is null or d.estado <> 'activo' or now() >= d.fin then return; end if;
  lim := public.ds_tope(d.k);
  if valor is null or valor < 0 or valor > lim[2] or (valor > 0 and valor < lim[1]) then raise exception 'tope'; end if;
  update public.desafios_rapidos set
      val_de   = case when de   = auth.uid() then valor else val_de end,
      val_para = case when para = auth.uid() then valor else val_para end
    where id = did;
end $$;

-- Mis desafíos: pendientes recientes, activos y terminados hace menos de 7 días
create or replace function public.ds_mios()
returns table (id bigint, soy_de boolean, otro_usuario text, otro_nombre text, k text, t text, ic text, sp text,
  modo text, unit text, estado text, creado timestamptz, ini timestamptz, fin timestamptz, mio numeric, suyo numeric,
  meta numeric, horas smallint)
language sql stable security definer set search_path = '' as $$
  select d.id, d.de = auth.uid(), p.usuario, p.nombre, d.k, d.t, d.ic, d.sp, d.modo, d.unit, d.estado, d.creado, d.ini, d.fin,
    case when d.de = auth.uid() then d.val_de else d.val_para end,
    case when d.de = auth.uid() then d.val_para else d.val_de end,
    d.meta, d.horas
  from public.desafios_rapidos d
  join public.publico p on p.user_id = case when d.de = auth.uid() then d.para else d.de end
  where auth.uid() in (d.de, d.para)
    and ((d.fin is null and d.creado > now() - interval '2 days') or d.fin > now() - interval '7 days')
  order by d.creado desc limit 80;
$$;

-- ---------- "En línea" privado ----------
-- Cada app avisa "sigo conectada" cada minuto. Nadie puede leer esta tabla directamente:
-- solo la función de abajo, que te devuelve únicamente a TUS amigos conectados.
create table if not exists public.presencia (
  user_id uuid primary key references auth.users(id) on delete cascade,
  visto   timestamptz not null default now()
);
alter table public.presencia enable row level security;
revoke all on public.presencia from anon, authenticated;

create or replace function public.ds_latido()
returns table (usuario text) language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid();
begin
  if yo is null then return; end if;
  insert into public.presencia (user_id, visto) values (yo, now())
    on conflict (user_id) do update set visto = excluded.visto;
  return query
    select p.usuario from public.amistades a
    join public.presencia s on s.user_id = case when a.de = yo then a.para else a.de end
    join public.publico p on p.user_id = s.user_id
    where a.estado = 'aceptada' and (a.de = yo or a.para = yo) and s.visto > now() - interval '3 minutes';
end $$;

revoke all on function public.ds_tope(text) from public, anon;
revoke all on function public.ds_crear(text,text,text,text,text,text,text,numeric,integer) from public, anon;
revoke all on function public.ds_mios() from public, anon;
revoke all on function public.ds_latido() from public, anon;
grant execute on function public.ds_tope(text) to authenticated;
grant execute on function public.ds_crear(text,text,text,text,text,text,text,numeric,integer) to authenticated;
grant execute on function public.ds_mios() to authenticated;
grant execute on function public.ds_latido() to authenticated;
