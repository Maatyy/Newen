-- =====================================================================
-- Newen · Ranking global de XP del mes
-- Cada cuenta sube su XP del mes (10 por ejercicio anotado y 10 por marca nueva)
-- y la app muestra el top 10 de todas las cuentas + tu puesto.
-- No borra ni cambia datos. Se puede correr más de una vez.
-- =====================================================================
alter table public.publico
  add column if not exists xp_mes     integer not null default 0,
  add column if not exists xp_mes_mes text    not null default '';   -- ej. '2026-12'

alter table public.publico drop constraint if exists publico_xp_mes_valido;
alter table public.publico add constraint publico_xp_mes_valido check (
  xp_mes between 0 and 50000 and xp_mes_mes ~ '^(\d{4}-\d{2})?$'
);

grant update (xp_mes, xp_mes_mes) on public.publico to authenticated;

-- Para que el ranking cargue rápido aunque haya muchas cuentas
create index if not exists publico_ranking_mes on public.publico (xp_mes_mes, xp_mes desc);
