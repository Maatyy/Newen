// POST /api/admin  { accion, ... }  (con el token de la sesión)
// Panel de administración. Solo para la cuenta de Soledad (correo fijo aquí, con el correo ya confirmado en Supabase).
import { json, sameOrigin, readJson } from '../lib/push.mjs';
import { supaReady, userFromReq, admin } from '../lib/supa.mjs';

const ADMINS = ['mm.vira37@gmail.com'];
const esAdmin = (u) => !!(u && u.email && (u.email_confirmed_at || u.confirmed_at) && ADMINS.includes(String(u.email).trim().toLowerCase()));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function rpc(fn, args) {
  const r = await admin('/rest/v1/rpc/' + fn, { method: 'POST', body: JSON.stringify(args) });
  if (!r.ok) { const t = await r.text().catch(() => ''); let m = ''; try { m = JSON.parse(t).message || ''; } catch {} throw new Error(fn + ' ' + r.status + (m ? ': ' + m : '')); }
  return r.json();
}
async function perfil(id) {
  const r = await admin('/rest/v1/perfiles?user_id=eq.' + id + '&select=*');
  if (!r.ok) throw new Error('db');
  return (await r.json())[0] || null;
}
async function guardarPerfil(id, cambio) {
  const ya = await perfil(id);
  const r = ya
    ? await admin('/rest/v1/perfiles?user_id=eq.' + id, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(cambio) })
    : await admin('/rest/v1/perfiles', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ user_id: id, ...cambio }) });
  if (!r.ok) throw new Error('db');
}

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (!sameOrigin(req)) return json(403, { error: 'origin' });
  if (!supaReady()) return json(503, { error: 'config' });
  const user = await userFromReq(req);
  if (!user) return json(401, { error: 'auth' });
  if (!esAdmin(user)) return json(403, { error: 'no_admin' });
  let b; try { b = await readJson(req); } catch { return json(400, { error: 'body' }); }
  const accion = b && b.accion;
  const id = b && b.id;
  try {
    if (accion === 'yo') return json(200, { admin: true });
    if (accion === 'resumen') return json(200, await rpc('admin_resumen', { dias: Math.max(1, Math.min(365, +b.dias || 7)) }));
    if (accion === 'usuarios') return json(200, await rpc('admin_usuarios', { q: String(b.q || '').slice(0, 60), lim: 50 }));
    if (accion === 'por_revisar') return json(200, await rpc('admin_usuarios_revisar', {}));
    if (accion === 'opiniones') {
      const r = await admin('/rest/v1/opiniones?select=estrellas,texto,donde,version,creada,user_id&order=creada.desc&limit=100');
      if (!r.ok) throw new Error('opiniones ' + r.status);
      const L = await r.json();
      const ids = [...new Set(L.map(o => o.user_id).filter(x => x && UUID.test(x)))];
      let us = {};
      if (ids.length) { const p = await admin('/rest/v1/publico?select=user_id,usuario&user_id=in.(' + ids.join(',') + ')'); if (p.ok) (await p.json()).forEach(x => { us[x.user_id] = x.usuario; }); }
      const t = await admin('/rest/v1/rpc/opiniones_resumen', { method: 'POST', body: '{}' });
      const res = t.ok ? await t.json() : {};
      return json(200, { total: (res && res.total) || L.length, promedio: (res && res.promedio) || 0, lista: L.map(o => ({ estrellas: o.estrellas, texto: o.texto, donde: o.donde, version: o.version, creada: o.creada, usuario: us[o.user_id] || null })) });
    }

    if (!id || !UUID.test(id)) return json(400, { error: 'id' });
    if (accion === 'amigos') return json(200, await rpc('admin_amigos', { uid: id }));
    if (accion === 'pro') {
      // Si paga con Mercado Pago no se toca desde aquí (seguiría cobrándose): la suscripción se cancela desde su app
      const p = await perfil(id);
      if (p && p.plan === 'pro' && p.mp_id && !p.pro_hasta) return json(409, { error: 'suscrito', detalle: 'paga Pro con Mercado Pago; la suscripción se cancela desde su app' });
      await guardarPerfil(id, b.on ? { plan: 'pro', pro_hasta: null, mp_id: null } : { plan: 'gratis', pro_hasta: null });
      return json(200, { ok: true });
    }
    if (accion === 'xp') {
      const d = Math.trunc(+b.delta || 0);
      if (!d || Math.abs(d) > 100000) return json(400, { error: 'delta' });
      const p = await perfil(id);
      const nuevo = Math.max(-1000000, Math.min(1000000, ((p && p.xp_extra) || 0) + d));
      // También el XP del mes (hora de Chile), para que cuente en el ranking de este mes
      const mes = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago', year: 'numeric', month: '2-digit' }).format(new Date()).slice(0, 7);
      const previo = p && p.xp_extra_mes_mes === mes ? (p.xp_extra_mes || 0) : 0;
      const delMes = Math.max(-1000000, Math.min(1000000, previo + d));
      try { await guardarPerfil(id, { xp_extra: nuevo, xp_extra_mes: delMes, xp_extra_mes_mes: mes }); }
      catch { await guardarPerfil(id, { xp_extra: nuevo }); } // si aún no se corrió ranking-en-vivo.sql
      return json(200, { ok: true, xp_extra: nuevo });
    }
    if (accion === 'renombrar') {
      // Le pone un @ temporal y le pide elegir otro (ese cambio no gasta su cambio del mes)
      if (id === user.id) return json(400, { error: 'yo_mismo' });
      for (let i = 0; i < 6; i++) {
        const nuevo = 'atleta_' + String(Math.floor(100000 + Math.random() * 900000));
        const r = await admin('/rest/v1/publico?user_id=eq.' + id, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ usuario: nuevo, usuario_cambiado: null, usuario_revisar: true }) });
        if (r.ok) { const fila = (await r.json())[0]; if (!fila) return json(404, { error: 'sin_usuario' }); return json(200, { ok: true, usuario: nuevo }); }
        if (r.status !== 409) { const t = await r.text().catch(() => ''); throw new Error('renombrar ' + r.status + ' ' + t.slice(0, 120)); }
      }
      return json(409, { error: 'ocupado' });
    }
    if (accion === 'ban') {
      if (id === user.id) return json(400, { error: 'yo_mismo' });
      const on = !!b.on;
      // Bloquea el inicio de sesión (≈100 años) o lo libera
      const r = await admin('/auth/v1/admin/users/' + id, { method: 'PUT', body: JSON.stringify({ ban_duration: on ? '876000h' : 'none' }) });
      if (!r.ok) return json(502, { error: 'auth_ban' });
      await guardarPerfil(id, { baneado: on });
      await admin('/rest/v1/publico?user_id=eq.' + id, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ oculto: on }) });
      return json(200, { ok: true });
    }
    return json(400, { error: 'accion' });
  } catch (e) {
    console.error('admin', accion, e && e.message);
    return json(502, { error: 'db', detalle: String((e && e.message) || '').slice(0, 200) });
  }
};
export const config = { path: '/api/admin' };
