-- =====================================================================
-- Newen · Marcos animados del avatar (Pro)
-- Guarda el marco que eligió cada cuenta para que se vea en su perfil público.
-- No borra ni cambia datos. Se puede correr más de una vez.
-- =====================================================================
alter table public.publico
  add column if not exists marco text not null default '';

alter table public.publico drop constraint if exists publico_marco_valido;
alter table public.publico add constraint publico_marco_valido check (marco ~ '^[a-z]{0,16}$');

grant update (marco) on public.publico to authenticated;
