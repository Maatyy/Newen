// POST /api/suscribir  { plan: 'm'|'a', email }  (con el token de la sesión)
// Crea la suscripción en Mercado Pago y devuelve el link de pago. El plan Pro se activa recién cuando Mercado Pago avisa que se pagó.
import { json, sameOrigin, readJson } from '../lib/push.mjs';
import { supaReady, userFromReq } from '../lib/supa.mjs';
import { PLANES, mpReady, mp } from '../lib/mp.mjs';

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (!sameOrigin(req)) return json(403, { error: 'origin' });
  if (!supaReady() || !mpReady()) return json(503, { error: 'config' });
  const user = await userFromReq(req);
  if (!user) return json(401, { error: 'auth' });
  let body; try { body = await readJson(req); } catch { return json(400, { error: 'body' }); }
  const plan = PLANES[body && body.plan];
  if (!plan) return json(400, { error: 'plan' });
  const email = String((body && body.email) || user.email || '').trim().toLowerCase();
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(email)) return json(400, { error: 'email' });
  const origin = new URL(req.url).origin;
  const r = await mp('/preapproval', {
    method: 'POST',
    body: JSON.stringify({
      reason: plan.reason,
      external_reference: user.id,
      payer_email: email,
      auto_recurring: { frequency: plan.frequency, frequency_type: 'months', transaction_amount: plan.amount, currency_id: 'CLP' },
      back_url: origin + '/?pago=ok',
      status: 'pending',
    }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.init_point) { console.error('mp preapproval', r.status, d && d.message); return json(502, { error: 'mp', detalle: d && d.message }); }
  return json(200, { url: d.init_point });
};
export const config = { path: '/api/suscribir' };
