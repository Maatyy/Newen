// POST /api/mp-webhook  (lo llama Mercado Pago)
// Configúralo en Mercado Pago → Tus integraciones → Webhooks, con el evento "Planes y suscripciones".
import { json } from '../lib/push.mjs';
import { supaReady } from '../lib/supa.mjs';
import { mpReady, mp, firmaOk, aplicarSuscripcion } from '../lib/mp.mjs';

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (!supaReady() || !mpReady()) return json(503, { error: 'config' });
  const url = new URL(req.url);
  let body = {}; try { body = JSON.parse((await req.text()).slice(0, 20000) || '{}'); } catch {}
  const tipo = body.type || url.searchParams.get('type') || url.searchParams.get('topic') || '';
  const id = (body.data && body.data.id) || url.searchParams.get('data.id') || url.searchParams.get('id') || '';
  if (!id || !/^[\w-]{1,64}$/.test(String(id))) return json(200, { ok: true, ignorado: true });
  if (!firmaOk(req, url.searchParams.get('data.id') || id)) return json(401, { error: 'firma' });

  let preId = null;
  if (/preapproval/.test(tipo) && !/authorized_payment/.test(tipo)) preId = id;
  else if (/authorized_payment/.test(tipo)) { // un cobro de la suscripción: buscamos a qué suscripción pertenece
    const r = await mp('/authorized_payments/' + encodeURIComponent(id));
    const d = await r.json().catch(() => ({}));
    preId = d && d.preapproval_id;
  }
  if (!preId) return json(200, { ok: true, ignorado: true });
  const r = await mp('/preapproval/' + encodeURIComponent(preId)); // siempre se consulta el estado real a Mercado Pago
  if (!r.ok) return json(502, { error: 'mp' });
  const ok = await aplicarSuscripcion(await r.json());
  return ok ? json(200, { ok: true }) : json(500, { error: 'db' });
};
export const config = { path: '/api/mp-webhook' };
