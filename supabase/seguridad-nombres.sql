-- =====================================================================
-- Newen · Seguridad de nombres y @usuarios
-- Impide guardar nombres con < o > y @usuarios con caracteres raros,
-- para que nadie pueda meter código en la página de los demás.
-- Primero limpia los nombres que ya tengan < o >. No borra cuentas.
-- Se puede correr más de una vez.
-- =====================================================================
update public.publico
   set nombre = left(regexp_replace(nombre, '[<>]', '', 'g'), 60)
 where nombre ~ '[<>]' or char_length(nombre) > 60;

alter table public.publico drop constraint if exists publico_nombre_seguro;
alter table public.publico add constraint publico_nombre_seguro check (
  nombre is null or (nombre !~ '[<>]' and char_length(nombre) <= 60)
);

-- Solo letras minúsculas, números, punto y guion bajo (igual que en la app).
-- "not valid": no revisa los @ que ya existen, solo los nuevos o cambiados.
alter table public.publico drop constraint if exists publico_usuario_seguro;
alter table public.publico add constraint publico_usuario_seguro check (
  usuario ~ '^[a-z0-9][a-z0-9._]{0,19}$'
) not valid;
