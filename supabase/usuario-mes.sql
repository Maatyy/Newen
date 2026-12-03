-- Newen · El @usuario se puede cambiar 1 vez al mes (se puede correr más de una vez)
alter table public.publico add column if not exists usuario_cambiado timestamptz;

create or replace function public.limitar_cambio_usuario() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.usuario is distinct from old.usuario then
    if current_user in ('authenticated', 'anon')
       and old.usuario_cambiado is not null
       and old.usuario_cambiado > now() - interval '30 days' then
      raise exception 'Solo puedes cambiar tu usuario una vez al mes' using errcode = 'P0001';
    end if;
    new.usuario_cambiado := now();
  elsif current_user in ('authenticated', 'anon') then
    new.usuario_cambiado := old.usuario_cambiado; -- nadie puede reiniciar su propio contador
  end if;
  return new;
end $$;

drop trigger if exists limitar_cambio_usuario on public.publico;
create trigger limitar_cambio_usuario before update on public.publico
  for each row execute function public.limitar_cambio_usuario();
