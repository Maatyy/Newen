// POST /api/eliminar-cuenta  { password }  (con el token de la sesión)
// Borra la cuenta y todos sus datos (las tablas tienen "on delete cascade"). Pide la clave para confirmar.
import { json, sameOrigin, readJson } from '../lib/push.mjs';
import { supaReady, userFromReq, admin, passwordOk } from '../lib/supa.mjs';

// Límite simple de intentos por cuenta (por instancia): 5 cada 15 minutos
const intentos = new Map();
function limitado(id) {
  const ahora = Date.now(), v = (intentos.get(id) || []).filter(t => ahora - t < 15 * 60 * 1000);
  v.push(ahora); intentos.set(id, v);
  return v.length > 5;
}

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (!sameOrigin(req)) return json(403, { error: 'origin' });
  if (!supaReady()) return json(503, { error: 'config' });
  const user = await userFromReq(req);
  if (!user) return json(401, { error: 'auth' });
  if (limitado(user.id)) return json(429, { error: 'rate' });
  let body; try { body = await readJson(req); } catch { return json(400, { error: 'body' }); }
  const pass = body && typeof body.password === 'string' ? body.password : '';
  if (!pass || pass.length > 200 || !user.email || !(await passwordOk(user.email, pass))) return json(403, { error: 'clave' });
  const r = await admin('/auth/v1/admin/users/' + encodeURIComponent(user.id), { method: 'DELETE' });
  if (!r.ok) return json(502, { error: 'delete' });
  return json(200, { ok: true });
};
export const config = { path: '/api/eliminar-cuenta' };
