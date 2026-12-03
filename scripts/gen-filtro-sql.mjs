// Genera supabase/filtro-usuario.sql desde public/filtro-usuario.js (misma lista, misma lógica).
// Uso: node scripts/gen-filtro-sql.mjs
import { writeFileSync } from 'node:fs';
import '../public/filtro-usuario.js';

const F = globalThis.NewenFiltro;
const arr = a => "array[\n    " + a.map(w => "'" + w.replace(/'/g, "''") + "'").join(', ').replace(/(.{1,110})(, |$)/g, '$1$2\n    ').trimEnd() + "\n  ]::text[]";

const col = t => t.replace(/(.)\1+/g, '$1');
const usarCol = w => { const c = col(w); return c === w || c.length >= 5 ? c : ''; };
const formas = w => { const f = F.fon(w); const fw = f !== w && f.length < 4 ? '' : f; return [w, usarCol(w), fw, fw ? usarCol(fw) : '']; };
const q = w => "'" + w.replace(/'/g, "''") + "'";
const tabla = a => "array[\n    " + a.map(w => '[' + formas(w).map(q).join(', ') + ']').join(',\n    ') + "\n  ]::text[]";

const sql = `-- =====================================================================
-- Newen · Bloqueo de @usuarios obscenos, ofensivos o de doble sentido (varios idiomas)
-- ARCHIVO GENERADO con \`node scripts/gen-filtro-sql.mjs\` desde public/filtro-usuario.js. No lo edites a mano.
-- Pega todo en Supabase → SQL Editor → Run. Se puede correr más de una vez.
-- =====================================================================

-- 1) La lógica, igual que en la app
-- Escritura "por sonido" (b/v, k/c/q, z/s, w/hu/gu, y/i, ll, ph, x/ch, j/h)
create or replace function public.usuario_fon(t text) returns text
language sql immutable set search_path = '' as $fn$
  select regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(
         regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(t,
         'ph', 'f', 'g'), 'vv', 'w', 'g'), 'qu(?=[ei])', 'k', 'g'), 'q', 'k', 'g'), 'ck', 'k', 'g'),
         'c(?=[aoulr])', 'k', 'g'), 'z', 's', 'g'), 'v', 'b', 'g'), 'll', 'y', 'g'), 'y', 'i', 'g'),
         'hu(?=[aeio])', 'w', 'g'), 'gu(?=[ei])', 'w', 'g'), 'x', 'ch', 'g'), '([aeo])j', '\\1h', 'g');
$fn$;

create or replace function public.usuario_ofensivo(u text) returns boolean
language plpgsql immutable set search_path = '' as $fn$
declare
  -- Para cada lista: [tal cual, con letras repetidas juntadas, por sonido, por sonido y juntadas]. '' = no se usa.
  contiene text[] := ${tabla(F.CONTIENE)};
  inicio   text[] := ${tabla(F.INICIO)};
  exacto   text[] := ${tabla(F.EXACTO)};
  prefijos text[] := ${arr(F.PREFIJOS)};
  prefijos_f text[] := ${arr(F.PREFIJOS.map(F.fon))};
  raw text; m text; m0 text; j text; jc text; c text; cc text; d text; p text; s int; i int; w text; wc text;
  letras text[]; lt text[]; pf text[]; cands text[]; v0 text[];
begin
  raw := regexp_replace(translate(lower(coalesce(u, '')), 'áàäâãåéèëêíìïîóòöôõúùüûñçý', 'aaaaaaeeeeiiiiooooouuuuncy'), '[^a-z0-9._]', '', 'g');
  if raw = '' then return false; end if;
  for d in select x[1] from regexp_matches(raw, '([0-9]+)', 'g') as x loop
    if d ~ '^(69)+$' or d = '1488' then return true; end if;
  end loop;
  letras := array(select x from unnest(regexp_split_to_array(raw, '[._0-9]+')) x where x <> '');
  v0 := array[translate(raw, '${F.LEET_DE}', '${F.LEET_A}'), translate(raw, '${F.LEET_DE}', '${F.LEET_A2}'), regexp_replace(raw, '[0-9]', '', 'g')];
  for s in 0..1 loop   -- 0 = tal cual, 1 = por sonido
    lt := case when s = 1 then array(select public.usuario_fon(x) from unnest(letras) x) else letras end;
    pf := case when s = 1 then prefijos_f else prefijos end;
    foreach m0 in array v0 loop
      m := case when s = 1 then public.usuario_fon(m0) else m0 end;
      j := replace(replace(m, '.', ''), '_', '');
      continue when j = '';
      jc := regexp_replace(j, '(.)\\1+', '\\1', 'g');
      cands := array[j] || array(select x from unnest(regexp_split_to_array(m, '[._]+')) x where x <> '') || lt;
      foreach p in array pf loop
        if length(j) > length(p) and left(j, length(p)) = p then cands := cands || substr(j, length(p) + 1); end if;
      end loop;
      for i in 1..array_length(contiene, 1) loop
        w := contiene[i][1 + 2 * s]; wc := contiene[i][2 + 2 * s];
        if (w <> '' and strpos(j, w) > 0) or (wc <> '' and strpos(jc, wc) > 0) then return true; end if;
      end loop;
      foreach c in array cands loop
        cc := regexp_replace(c, '(.)\\1+', '\\1', 'g');
        for i in 1..array_length(inicio, 1) loop
          w := inicio[i][1 + 2 * s]; wc := inicio[i][2 + 2 * s];
          if (w <> '' and left(c, length(w)) = w) or (wc <> '' and left(cc, length(wc)) = wc) then return true; end if;
        end loop;
        for i in 1..array_length(exacto, 1) loop
          w := exacto[i][1 + 2 * s]; wc := exacto[i][2 + 2 * s];
          if (w <> '' and c = w) or (wc <> '' and cc = wc) then return true; end if;
        end loop;
      end loop;
    end loop;
  end loop;
  return false;
end $fn$;
grant execute on function public.usuario_fon(text) to anon, authenticated;
grant execute on function public.usuario_ofensivo(text) to anon, authenticated;

-- 2) Marca para pedirle a alguien que cambie su @ (la pone el panel de admin)
alter table public.publico add column if not exists usuario_revisar boolean not null default false;
revoke update (usuario_revisar) on public.publico from authenticated, anon;

-- 3) La base rechaza @ ofensivos al crear la cuenta o al cambiar el @ (aunque alguien se salte la app)
create or replace function public.bloquear_usuario_ofensivo() returns trigger
language plpgsql set search_path = public as $$
begin
  if (tg_op = 'INSERT' or new.usuario is distinct from old.usuario) and public.usuario_ofensivo(new.usuario) then
    raise exception 'Ese usuario no está permitido' using errcode = 'P0002';
  end if;
  return new;
end $$;
drop trigger if exists bloquear_usuario_ofensivo on public.publico;
create trigger bloquear_usuario_ofensivo before insert or update of usuario on public.publico
  for each row execute function public.bloquear_usuario_ofensivo();

-- 4) Cambio de @ 1 vez al mes (reemplaza la versión de usuario-mes.sql):
--    cuando el admin obliga a cambiarlo, el contador queda libre para que la persona elija uno nuevo al tiro,
--    y al elegirlo se quita la marca de "revisar".
create or replace function public.limitar_cambio_usuario() returns trigger
language plpgsql set search_path = public as $$
begin
  if current_user in ('authenticated', 'anon') then
    new.usuario_revisar := old.usuario_revisar;
    if new.usuario is distinct from old.usuario then
      if old.usuario_cambiado is not null and old.usuario_cambiado > now() - interval '30 days' and not old.usuario_revisar then
        raise exception 'Solo puedes cambiar tu usuario una vez al mes' using errcode = 'P0001';
      end if;
      new.usuario_cambiado := now();
      new.usuario_revisar := false;
    else
      new.usuario_cambiado := old.usuario_cambiado; -- nadie puede reiniciar su propio contador
    end if;
  end if;
  return new;
end $$;
drop trigger if exists limitar_cambio_usuario on public.publico;
create trigger limitar_cambio_usuario before update on public.publico
  for each row execute function public.limitar_cambio_usuario();

-- 5) Panel de admin: lista de @ que ya existen y no pasan el filtro (solo el servidor con la llave secreta)
create or replace function public.admin_usuarios_revisar()
returns json language sql security definer set search_path = public as $$
  select coalesce(json_agg(t order by t.usuario), '[]'::json) from (
    select u.id, u.email, u.created_at as creada, u.last_sign_in_at as ultimo_ingreso,
           p.usuario, p.nombre, p.nivel, p.xp, p.usuario_revisar,
           coalesce(pf.plan, 'gratis') as plan, pf.pro_hasta,
           coalesce(pf.xp_extra, 0) as xp_extra, coalesce(pf.baneado, false) as baneado,
           (select count(*) from public.amistades a where a.estado = 'aceptada' and (a.de = u.id or a.para = u.id)) as amigos
    from public.publico p
    join auth.users u on u.id = p.user_id
    left join public.perfiles pf on pf.user_id = u.id
    where public.usuario_ofensivo(p.usuario) or p.usuario_revisar
    limit 100
  ) t;
$$;
revoke all on function public.admin_usuarios_revisar() from public, anon, authenticated;
`;

writeFileSync(new URL('../supabase/filtro-usuario.sql', import.meta.url), sql);
console.log('supabase/filtro-usuario.sql generado:', F.CONTIENE.length + F.INICIO.length + F.EXACTO.length, 'palabras');
