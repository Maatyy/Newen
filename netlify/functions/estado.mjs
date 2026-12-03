// GET /api/estado  → qué variables de Netlify están cargadas en este sitio (solo sí/no, nunca los valores)
import { json } from '../lib/push.mjs';
// Tipo de llave (nunca el valor): sirve para ver si se pegó la correcta
const tipo = (v) => { if (!v) return 'falta'; const t = v.trim(); const k = t.startsWith('sb_secret_') ? 'secreta (sb_secret_)' : t.startsWith('sb_publishable_') ? 'PUBLICA (sb_publishable_), no sirve aquí' : t.startsWith('eyJ') ? 'antigua (JWT)' : 'no reconocida'; return k + (t !== v ? ' · tenía espacios' : ''); };
export default async () => json(200, {
  supabase_url: !!process.env.SUPABASE_URL,
  supabase_anon_key: !!process.env.SUPABASE_ANON_KEY,
  supabase_service_role_key: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
  tipo_service_role_key: tipo(process.env.SUPABASE_SERVICE_ROLE_KEY),
  supabase_url_ok: /^https:\/\/[a-z0-9]+\.supabase\.co\/?(rest\/v1\/?)?$/.test((process.env.SUPABASE_URL || '').trim()),
  mp_access_token: !!process.env.MP_ACCESS_TOKEN,
  mp_webhook_secret: !!process.env.MP_WEBHOOK_SECRET,
  pro_beta_gratis: process.env.PRO_BETA_GRATIS === 'true',
  contexto: process.env.CONTEXT || null,
});
export const config = { path: '/api/estado' };
