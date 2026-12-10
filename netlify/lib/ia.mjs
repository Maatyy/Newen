// IA de Newen (Claude API): quién puede usarla, cuántas veces al día y la llamada a Claude.
// Variables en Netlify:
//   ANTHROPIC_API_KEY  → la key del workspace "Pruebas" de la Claude Console (nunca va en el navegador)
//   IA_ABIERTA         → "true" para abrirla a las cuentas Pro. Sin esa variable, solo la cuenta admin puede usarla (modo prueba).
import { getStore } from '@netlify/blobs';
import { admin } from './supa.mjs';

export const MODELO = 'claude-haiku-5-5'; // el más barato; lee fotos
export const LIMITES = { escanear: 10, rutina: 3 }; // por día, igual que en la app (FOTOS_DIA y AJUSTES_DIA)
const ADMINS = ['mm.vira37@gmail.com'];

export const iaReady = () => !!process.env.ANTHROPIC_API_KEY;
const esAdmin = (u) => !!(u && u.email && (u.email_confirmed_at || u.confirmed_at) && ADMINS.includes(String(u.email).trim().toLowerCase()));

// ¿Esta cuenta puede usar la IA? Admin siempre; el resto solo si IA_ABIERTA = "true" y tiene Pro vigente.
export async function puedeUsarIA(user) {
  if (esAdmin(user)) return true;
  if (process.env.IA_ABIERTA !== 'true') return false;
  const r = await admin('/rest/v1/perfiles?user_id=eq.' + encodeURIComponent(user.id) + '&select=plan,pro_hasta,baneado');
  if (!r.ok) return false;
  const p = (await r.json().catch(() => []))[0];
  if (!p || p.baneado) return false;
  if (p.plan !== 'pro' && p.plan !== 'pro_beta') return false;
  return !p.pro_hasta || new Date(p.pro_hasta) > new Date();
}

// Cupo diario por cuenta (hora de Chile). Se revisa antes de llamar a la IA y se descuenta solo si respondió bien.
const cupoKey = (userId, tipo) => userId + ':' + tipo + ':' + new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Santiago' });
const usoStore = () => getStore({ name: 'ia-uso', consistency: 'strong' });
async function usados(key) { return Number(await usoStore().get(key).catch(() => 0)) || 0; }
export async function hayCupo(userId, tipo) { return (await usados(cupoKey(userId, tipo))) < (LIMITES[tipo] || 0); }
export async function sumarCupo(userId, tipo) { const k = cupoKey(userId, tipo), n = (await usados(k)) + 1; await usoStore().set(k, String(n)); return n; }

// Llama a Claude obligándolo a responder con la herramienta indicada (así la respuesta siempre es un JSON con la forma pedida)
export async function claude({ sistema, contenido, herramienta, maxTokens = 1200 }) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': String(process.env.ANTHROPIC_API_KEY || '').trim(),
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: MODELO,
      max_tokens: maxTokens,
      system: sistema,
      tools: [herramienta],
      tool_choice: { type: 'tool', name: herramienta.name },
      messages: [{ role: 'user', content: contenido }],
    }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = (d && d.error && d.error.message) || '';
    console.error('claude', r.status, msg);
    // Sin saldo o con el tope de gasto alcanzado, la API responde 400 con un mensaje sobre créditos
    if (/credit|billing|spend/i.test(msg)) throw new Error('sin_saldo');
    throw new Error('ia_' + r.status);
  }
  const uso = (d.content || []).find(b => b.type === 'tool_use' && b.name === herramienta.name);
  if (!uso) throw new Error('ia_vacia');
  return uso.input;
}
