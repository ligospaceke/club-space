const WORKER = 'https://pay.your-domain.co.ke'; // Cloudflare Worker: /api/login and /api/stkpush
export const DEMO = true; // set false once the Worker is live
export const normalisePhone = p => { const d = String(p).replace(/\D/g, ''); if (/^0[17]\d{8}$/.test(d)) return '254' + d.slice(1); if (/^254[17]\d{8}$/.test(d)) return d; return null };
export const DEPT_KEYS = ['drinks', 'kitchen', 'pool', 'events', 'rooms', 'parking'];
// DEMO ONLY logins. In production the Worker checks credentials and returns a signed session.
const USERS = { 'owner@clubspace.co.ke': { pw: 'owner123', role: 'ceo', dept: 'all' }, ...Object.fromEntries(DEPT_KEYS.map(d => [`${d}@clubspace.co.ke`, { pw: `${d}123`, role: 'staff', dept: d }])) };
const post = async (path, body) => { try { return await (await fetch(WORKER + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json() } catch { return { ok: false, success: false, message: 'Could not reach the server. Check your connection and try again.' } } };
export async function login(email, password) {
  if (DEMO) { await new Promise(r => setTimeout(r, 500)); const u = USERS[String(email).trim().toLowerCase()]; return u && u.pw === password ? { ok: true, ...u } : { ok: false, message: 'Email or password is wrong.' } }
  return post('/api/login', { email, password });
}
export async function stkPush(phone, amount, reference) {
  if (DEMO) { await new Promise(r => setTimeout(r, 1100)); return { success: true } }
  return post('/api/stkpush', { phone, amount, reference });
}
