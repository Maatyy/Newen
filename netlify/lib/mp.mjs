// Mercado Pago: suscripciones de Newen Pro (sin plan asociado, con pago pendiente).
// Variables en Netlify: MP_ACCESS_TOKEN (Access Token de tu aplicación; empieza con APP_USR- o TEST-) y MP_WEBHOOK_SECRET (clave secreta de Webhooks).
import crypto from 'node:crypto';
import { admin } from './supa.mjs';

// Los precios se fijan aquí, en el servidor (el navegador solo dice "mensual" o "anual")
export const PLANES = {
  m: { reason: 'Newen Pro mensual', frequency: 1, amount: 5990 },
  a: { reason: 'Newen Pro anual', frequency: 12, amount: 49990 },
};
export const mpReady = () => !!process.env.MP_ACCESS_TOKEN;

export function mp(path, init = {}) {
  return fetch('https://api.mercadopago.com' + path, {
    ...init,
    headers: { Authorization: 'Bearer ' + process.env.MP_ACCESS_TOKEN, 'Content-Type': 'application/json', ...(init.headers || {}) },
  });
}

// Revisa la firma x-signature que manda Mercado Pago (si configuraste MP_WEBHOOK_SECRET)
export function firmaOk(req, dataId) {
  const secret = process.env.MP_WEBHOOK_SECRET;
  if (!secret) return true; // sin clave igual es seguro: el estado se consulta directo a Mercado Pago
  const sig = req.headers.get('x-signature') || '', rid = req.headers.get('x-request-id') || '';
  const parts = Object.fromEntries(sig.split(',').map(p => p.split('=').map(x => x.trim())).filter(p => p.length === 2));
  if (!parts.ts || !parts.v1) return false;
  const manifest = `id:${String(dataId).toLowerCase()};request-id:${rid};ts:${parts.ts};`;
  const h = crypto.createHmac('sha256', secret).update(manifest).digest('hex');
  try { return crypto.timingSafeEqual(Buffer.from(h), Buffer.from(parts.v1)); } catch { return false; }
}

// Guarda en Supabase el plan según el estado de la suscripción
export async function aplicarSuscripcion(pre) {
  const uid = pre && pre.external_reference;
  if (!uid || !/^[0-9a-f-]{36}$/i.test(uid)) return false;
  const q = '/rest/v1/perfiles?user_id=eq.' + encodeURIComponent(uid);
  const cur = await admin(q + '&select=user_id,plan,pro_hasta,mp_id');
  if (!cur.ok) return false;
  const rows = await cur.json();
  const p = rows[0] || null;
  let cambio;
  if (pre.status === 'authorized') cambio = { plan: 'pro', pro_hasta: null, mp_id: pre.id };
  else if (pre.status === 'cancelled' || pre.status === 'paused') {
    // Solo cuenta si es la suscripción con la que la cuenta tiene Pro. Una suscripción que se abrió y nunca se pagó
    // (Mercado Pago la cancela sola después) no da Pro, y una suscripción vieja no le quita el Pro a una nueva.
    if (!p || p.plan !== 'pro' || p.mp_id !== pre.id) return true;
    if (p.pro_hasta) return true; // ya se había registrado la cancelación
    // Sigue con Pro hasta el final del período que ya pagó
    const prox = pre.next_payment_date ? new Date(pre.next_payment_date) : null;
    const hasta = prox && prox > new Date() ? prox.toISOString() : new Date().toISOString();
    cambio = { pro_hasta: hasta };
  } else return true; // pending: todavía no paga
  const r = rows.length
    ? await admin(q, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(cambio) })
    : await admin('/rest/v1/perfiles', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ user_id: uid, ...cambio }) });
  return r.ok;
}
