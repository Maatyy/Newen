-- =====================================================================
-- Newen · Ranking en vivo
-- Cuando una cuenta sube su XP del mes, Supabase avisa al instante a las apps
-- abiertas y el ranking se mueve solo, sin recargar.
-- No borra ni cambia datos. Se puede correr más de una vez.
-- =====================================================================
do $$ begin
  alter publication supabase_realtime add table public.publico;
exception when duplicate_object then null; when undefined_object then null; end $$;
