// Pagos con Mercado Pago: se prueba con un Mercado Pago y un Supabase simulados (fetch falso).
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

process.env.SUPABASE_URL = 'https://abc.supabase.co';
process.env.SUPABASE_ANON_KEY = 'anon';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_x';
process.env.MP_ACCESS_TOKEN = 'TEST-123';
process.env.MP_WEBHOOK_SECRET = 'secreto';

const { aplicarSuscripcion, firmaOk } = await import('../netlify/lib/mp.mjs');
const webhook = (await import('../netlify/functions/mp-webhook.mjs')).default;
const suscribir = (await import('../netlify/functions/suscribir.mjs')).default;

const UID = '11111111-2222-3333-4444-555555555555';
let perfil, escrituras, mpData, mpPosts;
const res = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
beforeEach(() => {
  perfil = null; escrituras = []; mpData = {}; mpPosts = [];
  globalThis.fetch = async (url, init = {}) => {
    const u = String(url), m = init.method || 'GET';
    if (u.includes('/auth/v1/user')) return res(200, { id: UID, email: 'a@b.cl' });
    if (u.includes('/rest/v1/perfiles')) {
      if (m === 'GET') return res(200, perfil ? [perfil] : []);
      const b = JSON.parse(init.body); escrituras.push({ m, b }); perfil = { ...(perfil || { user_id: UID }), ...b }; return new Response(null, { status: 204 });
    }
    if (u.startsWith('https://api.mercadopago.com')) {
      if (m === 'POST') { mpPosts.push(JSON.parse(init.body)); return res(201, { id: 'pre1', init_point: 'https://www.mercadopago.cl/subscriptions/checkout?preapproval_id=pre1' }); }
      const k = u.replace('https://api.mercadopago.com', ''); return mpData[k] ? res(200, mpData[k]) : res(404, {});
    }
    throw new Error('fetch inesperado ' + u);
  };
});
const futuro = new Date(Date.now() + 20 * 864e5).toISOString();

test('pago autorizado: activa Pro y guarda la suscripción', async () => {
  assert.equal(await aplicarSuscripcion({ id: 'pre1', status: 'authorized', external_reference: UID }), true);
  assert.deepEqual(perfil, { user_id: UID, plan: 'pro', pro_hasta: null, mp_id: 'pre1' });
});
test('suscripción abierta y nunca pagada que se cancela: NO da Pro', async () => {
  perfil = { user_id: UID, plan: 'gratis', pro_hasta: null, mp_id: null };
  await aplicarSuscripcion({ id: 'pre9', status: 'cancelled', external_reference: UID, next_payment_date: futuro });
  assert.equal(escrituras.length, 0); assert.equal(perfil.plan, 'gratis');
});
test('cancela su suscripción: mantiene Pro hasta el fin del período pagado', async () => {
  perfil = { user_id: UID, plan: 'pro', pro_hasta: null, mp_id: 'pre1' };
  await aplicarSuscripcion({ id: 'pre1', status: 'cancelled', external_reference: UID, next_payment_date: futuro });
  assert.equal(perfil.plan, 'pro'); assert.equal(perfil.pro_hasta, futuro);
});
test('una suscripción vieja cancelada no toca la nueva', async () => {
  perfil = { user_id: UID, plan: 'pro', pro_hasta: null, mp_id: 'pre2' };
  await aplicarSuscripcion({ id: 'pre1', status: 'cancelled', external_reference: UID, next_payment_date: futuro });
  assert.equal(escrituras.length, 0);
});
test('Pro regalado por el admin: una suscripción cancelada no le pone fecha de término', async () => {
  perfil = { user_id: UID, plan: 'pro', pro_hasta: null, mp_id: null };
  await aplicarSuscripcion({ id: 'pre1', status: 'cancelled', external_reference: UID, next_payment_date: futuro });
  assert.equal(escrituras.length, 0);
});
test('pendiente o referencia inválida: no hace nada', async () => {
  assert.equal(await aplicarSuscripcion({ id: 'p', status: 'pending', external_reference: UID }), true);
  assert.equal(await aplicarSuscripcion({ id: 'p', status: 'authorized', external_reference: 'otra-cosa' }), false);
  assert.equal(escrituras.length, 0);
});

const firmar = (id, rid, ts = '1700000000') => 'ts=' + ts + ',v1=' + crypto.createHmac('sha256', 'secreto').update(`id:${id};request-id:${rid};ts:${ts};`).digest('hex');
const reqWh = (q, body, sig) => new Request('https://newenb.netlify.app/api/mp-webhook?' + q, { method: 'POST', headers: { 'x-signature': sig, 'x-request-id': 'r1' }, body: JSON.stringify(body) });

test('firma del webhook: acepta la correcta y rechaza una falsa', () => {
  assert.equal(firmaOk(reqWh('data.id=pre1', {}, firmar('pre1', 'r1')), 'pre1'), true);
  assert.equal(firmaOk(reqWh('data.id=pre1', {}, firmar('pre1', 'otra')), 'pre1'), false);
  assert.equal(firmaOk(reqWh('data.id=pre1', {}, 'ts=1,v1=abc'), 'pre1'), false);
});
test('webhook de suscripción autorizada: consulta a Mercado Pago y activa Pro', async () => {
  mpData['/preapproval/pre1'] = { id: 'pre1', status: 'authorized', external_reference: UID };
  const r = await webhook(reqWh('data.id=pre1&type=subscription_preapproval', { type: 'subscription_preapproval', data: { id: 'pre1' } }, firmar('pre1', 'r1')));
  assert.equal(r.status, 200); assert.equal(perfil.plan, 'pro'); assert.equal(perfil.mp_id, 'pre1');
});
test('webhook de cobro mensual: llega a la suscripción y mantiene Pro', async () => {
  mpData['/authorized_payments/777'] = { id: 777, preapproval_id: 'pre1' };
  mpData['/preapproval/pre1'] = { id: 'pre1', status: 'authorized', external_reference: UID };
  const r = await webhook(reqWh('data.id=777&type=subscription_authorized_payment', { type: 'subscription_authorized_payment', data: { id: '777' } }, firmar('777', 'r1')));
  assert.equal(r.status, 200); assert.equal(perfil.plan, 'pro');
});
test('webhook con firma falsa: no cambia nada', async () => {
  mpData['/preapproval/pre1'] = { id: 'pre1', status: 'authorized', external_reference: UID };
  const r = await webhook(reqWh('data.id=pre1&type=subscription_preapproval', { type: 'subscription_preapproval', data: { id: 'pre1' } }, 'ts=1,v1=00'));
  assert.equal(r.status, 401); assert.equal(perfil, null);
});
test('suscribir: el precio lo pone el servidor ($5.990 mes, $49.990 año en CLP)', async () => {
  const req = (plan) => new Request('https://newenb.netlify.app/api/suscribir', { method: 'POST', headers: { Authorization: 'Bearer t', Origin: 'https://newenb.netlify.app', 'Content-Type': 'application/json' }, body: JSON.stringify({ plan, email: 'a@b.cl', amount: 1 }) });
  let r = await suscribir(req('m')); assert.equal(r.status, 200);
  r = await suscribir(req('a')); assert.equal(r.status, 200);
  assert.deepEqual(mpPosts.map(p => [p.auto_recurring.transaction_amount, p.auto_recurring.frequency, p.auto_recurring.currency_id, p.external_reference]), [[5990, 1, 'CLP', UID], [49990, 12, 'CLP', UID]]);
  r = await suscribir(req('gratis')); assert.equal(r.status, 400);
});
