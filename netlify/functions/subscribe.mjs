// POST /api/subscribe   { sub, state }  → guarda o actualiza la suscripción y el estado del día
// DELETE /api/subscribe { sub }         → la borra
import { validSubscription, cleanState, subId } from '../lib/core.mjs';
import { subsStore, json, sameOrigin, readJson } from '../lib/push.mjs';
import { supaReady, userFromReq } from '../lib/supa.mjs';
import { getStore } from '@netlify/blobs';

// Si viene con sesión, recuerda qué teléfonos son de esa cuenta (para los avisos de desafíos). Máximo 5.
async function ligar(req, id) {
  if (!supaReady() || !req.headers.get('authorization')) return;
  const user = await userFromReq(req).catch(() => null);
  if (!user) return;
  const st = getStore({ name: 'push-users', consistency: 'strong' });
  const ids = (await st.get(user.id, { type: 'json' }).catch(() => null)) || [];
  if (ids[0] === id) return;
  await st.setJSON(user.id, [id].concat(ids.filter(x => x !== id)).slice(0, 5));
}

export default async (req) => {
  if (req.method !== 'POST' && req.method !== 'DELETE') return json(405, { error: 'method' });
  if (!sameOrigin(req)) return json(403, { error: 'origin' });
  let body;
  try { body = await readJson(req); } catch { return json(400, { error: 'body' }); }
  const sub = validSubscription(body && body.sub);
  if (!sub) return json(400, { error: 'sub' });
  const store = subsStore(), id = subId(sub.endpoint);

  if (req.method === 'DELETE') { await store.delete(id); return json(200, { ok: true }); }

  const prev = await store.get(id, { type: 'json' }).catch(() => null);
  await store.setJSON(id, {
    sub,
    state: cleanState(body.state),
    sent: (prev && prev.sent) || null,
    lastTest: (prev && prev.lastTest) || 0,
    updated: Date.now(),
  });
  await ligar(req, id).catch(() => {});
  return json(200, { ok: true });
};
export const config = { path: '/api/subscribe' };
