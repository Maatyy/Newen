// POST /api/cancelar-pro  (con el token de la sesión)
// Cancela la suscripción en Mercado Pago. Pro sigue activo hasta el final del período ya pagado.
import { json, sameOrigin } from '../lib/push.mjs';
import { supaReady, userFromReq } from '../lib/supa.mjs';
import { mpReady, mp, aplicarSuscripcion } from '../lib/mp.mjs';

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (!sameOrigin(req)) return json(403, { error: 'origin' });
  if (!supaReady() || !mpReady()) return json(503, { error: 'config' });
  const user = await userFromReq(req);
  if (!user) return json(401, { error: 'auth' });
  const s = await mp('/preapproval/search?external_reference=' + encodeURIComponent(user.id) + '&limit=20');
  const d = await s.json().catch(() => ({}));
  const activas = ((d && d.results) || []).filter(p => p.external_reference === user.id && (p.status === 'authorized' || p.status === 'pending'));
  if (!activas.length) return json(404, { error: 'sin_suscripcion' });
  let hasta = null;
  for (const p of activas) {
    const r = await mp('/preapproval/' + encodeURIComponent(p.id), { method: 'PUT', body: JSON.stringify({ status: 'cancelled' }) });
    if (!r.ok) return json(502, { error: 'mp' });
    const g = await mp('/preapproval/' + encodeURIComponent(p.id));
    const pre = await g.json().catch(() => null);
    if (pre && p.status === 'authorized') { await aplicarSuscripcion(pre); hasta = pre.next_payment_date || hasta; }
  }
  return json(200, { ok: true, hasta });
};
export const config = { path: '/api/cancelar-pro' };
