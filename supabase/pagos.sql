-- Newen Pro con Mercado Pago: columnas para la suscripción (se puede correr más de una vez)
alter table public.perfiles add column if not exists pro_hasta timestamptz;
alter table public.perfiles add column if not exists mp_id text;
-- Solo el servidor (funciones de Netlify con la llave secreta) cambia el plan: el navegador no puede tocar estas columnas
revoke update (plan, pro_hasta, mp_id) on public.perfiles from authenticated, anon;
