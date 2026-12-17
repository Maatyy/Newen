// GET /api/estado  → qué variables de Netlify están cargadas en este sitio (solo sí/no, nunca los valores)
import { json } from '../lib/push.mjs';
import { admin, supaReady } from '../lib/supa.mjs';
// Tipo de llave (nunca el valor): sirve para ver si se pegó la correcta
const tipo = (v) => { if (!v) return 'falta'; const t = v.trim(); const k = t.startsWith('sb_secret_') ? 'secreta (sb_secret_)' : t.startsWith('sb_publishable_') ? 'PUBLICA (sb_publishable_), no sirve aquí' : t.startsWith('eyJ') ? 'antigua (JWT)' : 'no reconocida'; return k + (t !== v ? ' · tenía espacios' : ''); };
export default async () => {
  // Prueba real: ¿Supabase acepta la llave secreta?
  let prueba = 'sin probar';
  if (supaReady()) { try { const r = await admin('/rest/v1/perfiles?select=user_id&limit=1'); prueba = r.ok ? 'OK, Supabase acepta la llave' : 'Supabase responde ' + r.status + ': ' + ((await r.json().catch(() => ({}))).message || ''); } catch (e) { prueba = 'sin conexión con Supabase'; } }
  const k = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const raros = [...k].filter(c => !/[A-Za-z0-9_.\-]/.test(c)).map(c => 'U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'));
  return json(200, {
  prueba_llave_secreta: prueba,
  largo_llave_secreta: k.length,
  llave_con_caracteres_raros: raros.length ? raros.join(' ') : false,
  supabase_url: !!process.env.SUPABASE_URL,
  supabase_anon_key: !!process.env.SUPABASE_ANON_KEY,
  supabase_service_role_key: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
  tipo_service_role_key: tipo(process.env.SUPABASE_SERVICE_ROLE_KEY),
  supabase_url_ok: /^https:\/\/[a-z0-9]+\.supabase\.co\/?(rest\/v1\/?)?$/.test((process.env.SUPABASE_URL || '').trim()),
  mp_access_token: !!process.env.MP_ACCESS_TOKEN,
  mp_webhook_secret: !!process.env.MP_WEBHOOK_SECRET,
  anthropic_api_key: !!process.env.ANTHROPIC_API_KEY,
  ia_abierta_a_pro: process.env.IA_ABIERTA === 'true',
  pro_beta_gratis: process.env.PRO_BETA_GRATIS === 'true',
  contexto: process.env.CONTEXT || null,
  });
};
export const config = { path: '/api/estado' };
