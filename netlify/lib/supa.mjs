// Ayudas para hablar con Supabase desde las funciones (sin dependencias extra).
// Variables en Netlify: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (esta última nunca va en el navegador).
export const supaReady = () => !!(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY);
const base = () => process.env.SUPABASE_URL.trim().replace(/\/+$/, '').replace(/\/(rest|auth)\/v1$/, '');

// Devuelve el usuario dueño del token, o null si el token no es válido
export async function userFromReq(req) {
  const h = req.headers.get('authorization') || '';
  const tok = h.startsWith('Bearer ') ? h.slice(7).trim() : '';
  if (!tok || tok.length > 4000) return null;
  const r = await fetch(base() + '/auth/v1/user', { headers: { apikey: process.env.SUPABASE_ANON_KEY.trim(), Authorization: 'Bearer ' + tok } });
  if (!r.ok) return null;
  const u = await r.json().catch(() => null);
  return u && u.id ? u : null;
}

// Llamadas con la llave de servicio (saltan las reglas RLS: usar solo después de verificar al usuario)
export function admin(path, init = {}) {
  const k = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  // Las llaves nuevas (sb_secret_...) van solo en "apikey"; las antiguas (service_role, JWT) también en Authorization
  const auth = k.startsWith('eyJ') ? { Authorization: 'Bearer ' + k } : {};
  return fetch(base() + path, { ...init, headers: { apikey: k, ...auth, 'Content-Type': 'application/json', ...(init.headers || {}) } });
}

// Comprueba la clave del usuario iniciando sesión con ella
export async function passwordOk(email, password) {
  const r = await fetch(base() + '/auth/v1/token?grant_type=password', {
    method: 'POST', headers: { apikey: process.env.SUPABASE_ANON_KEY.trim(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return r.ok;
}
