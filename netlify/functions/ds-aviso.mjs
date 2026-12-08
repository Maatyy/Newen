// POST /api/ds-aviso { id }  (con el token de la sesión)
// Avisa al celular del rival: "te desafía" (cuando lo creas) o "aceptó tu desafío" (cuando lo aceptas).
// Solo avisa una vez por desafío y por paso, y solo si quien llama participa en el desafío.
import { json, sameOrigin, readJson, vapidReady, send, subsStore } from '../lib/push.mjs';
import { supaReady, userFromReq, admin } from '../lib/supa.mjs';
import { getStore } from '@netlify/blobs';

const usersStore = () => getStore({ name: 'push-users', consistency: 'strong' });
const sentStore = () => getStore({ name: 'ds-avisos', consistency: 'strong' });

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (!sameOrigin(req)) return json(403, { error: 'origin' });
  if (!supaReady() || !vapidReady()) return json(503, { error: 'config' });
  const user = await userFromReq(req);
  if (!user) return json(401, { error: 'auth' });
  let body; try { body = await readJson(req, 2000); } catch { return json(400, { error: 'body' }); }
  const id = Number(body && body.id);
  if (!Number.isInteger(id) || id <= 0) return json(400, { error: 'id' });

  const r = await admin('/rest/v1/desafios_rapidos?select=id,de,para,t,estado,horas&id=eq.' + id);
  const row = r.ok ? (await r.json().catch(() => []))[0] : null;
  if (!row || (row.de !== user.id && row.para !== user.id)) return json(404, { error: 'desafio' });

  // Qué aviso toca según el estado y quién llama
  let para, paso;
  if (row.estado === 'pendiente' && row.de === user.id) { para = row.para; paso = 'nuevo'; }
  else if (row.estado === 'activo' && row.para === user.id) { para = row.de; paso = 'acepto'; }
  else return json(200, { ok: true, nada: true });

  const sent = sentStore(), key = id + ':' + paso;
  if (await sent.get(key)) return json(200, { ok: true, ya: true });
  await sent.set(key, String(Date.now()));

  const p = await admin('/rest/v1/publico?select=usuario,nombre&user_id=eq.' + encodeURIComponent(user.id));
  const yo = p.ok ? (await p.json().catch(() => []))[0] : null;
  const quien = String((yo && (yo.nombre || ('@' + yo.usuario))) || 'Alguien').slice(0, 40);
  const titulo = String(row.t || 'Desafío').slice(0, 60), rapido = Number(row.horas) === 1;
  const msg = paso === 'nuevo'
    ? { title: (rapido ? '⚡ ' : '⚔️ ') + quien + ' te desafía', body: '«' + titulo + '»' + (rapido ? ' · 1 hora. Acéptalo antes de que venza.' : '. Acéptalo en Amigos.'), url: '/#tu', tag: 'ds-' + id }
    : { title: '🔥 ' + quien + ' aceptó tu desafío', body: '«' + titulo + '»' + (rapido ? ' · ¡Corre la hora!' : ' · ¡Empezó!'), url: '/#tu', tag: 'ds-' + id };

  const ids = (await usersStore().get(para, { type: 'json' }).catch(() => null)) || [];
  const subs = subsStore(); let enviados = 0;
  for (const sid of ids.slice(0, 5)) {
    const rec = await subs.get(sid, { type: 'json' }).catch(() => null);
    if (!rec || !rec.sub) continue;
    const res = await send(rec.sub, msg);
    if (res === 'gone') await subs.delete(sid); else if (res === 'ok') enviados++;
  }
  return json(200, { ok: true, enviados });
};
export const config = { path: '/api/ds-aviso' };
