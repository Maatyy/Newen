-- =====================================================================
-- Newen · Ranking en vivo
-- Cuando una cuenta sube su XP del mes, Supabase avisa al instante a las apps
-- abiertas y el ranking se mueve solo, sin recargar.
-- No borra ni cambia datos. Se puede correr más de una vez.
-- =====================================================================
do $$ begin
  alter publication supabase_realtime add table public.publico;
exception when duplicate_object then null; when undefined_object then null; end $$;

-- XP que das desde el panel de admin: también cuenta en el XP del mes en que lo das
alter table public.perfiles add column if not exists xp_extra_mes     integer not null default 0;
alter table public.perfiles add column if not exists xp_extra_mes_mes text    not null default '';
revoke update (xp_extra_mes, xp_extra_mes_mes) on public.perfiles from authenticated, anon;

-- Para que la app note al instante el XP o el Pro que le das desde el panel
do $$ begin
  alter publication supabase_realtime add table public.perfiles;
exception when duplicate_object then null; when undefined_object then null; end $$;
