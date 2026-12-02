// POST /api/activar-beta  { activar: true|false }  (con el token de la sesión)
// Activa o quita "Pro gratis durante la beta". El plan lo cambia el servidor, nunca el navegador.
// Solo funciona si en Netlify la variable PRO_BETA_GRATIS vale "true". Un plan "pro" pagado nunca se toca.
import { json, sameOrigin, readJson } from '../lib/push.mjs';
import { supaReady, userFromReq, admin } from '../lib/supa.mjs';

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (!sameOrigin(req)) return json(403, { error: 'origin' });
  if (!supaReady()) return json(503, { error: 'config' });
  const user = await userFromReq(req);
  if (!user) return json(401, { error: 'auth' });
  let body; try { body = await readJson(req); } catch { return json(400, { error: 'body' }); }
  const activar = !!(body && body.activar === true);
  if (activar && process.env.PRO_BETA_GRATIS !== 'true') return json(403, { error: 'beta' });

  const q = '/rest/v1/perfiles?user_id=eq.' + encodeURIComponent(user.id);
  const cur = await admin(q + '&select=plan');
  if (!cur.ok) return json(502, { error: 'db' });
  const rows = await cur.json();
  const actual = (rows[0] && rows[0].plan) || 'gratis';
  if (actual === 'pro') return json(200, { plan: 'pro' });
  const plan = activar ? 'pro_beta' : 'gratis';
  const r = rows.length
    ? await admin(q, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ plan }) })
    : await admin('/rest/v1/perfiles', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ user_id: user.id, plan }) });
  if (!r.ok) return json(502, { error: 'db' });
  return json(200, { plan });
};
export const config = { path: '/api/activar-beta' };
