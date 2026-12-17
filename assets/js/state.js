const L = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
const S = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const kes = n => 'KES ' + Number(n).toLocaleString('en-KE');
const bus = new EventTarget(), emit = n => bus.dispatchEvent(new Event(n));
export const on = (n, f) => bus.addEventListener(n, f);
export const state = {
  theme: L('cs_theme', 'club'), mode: L('cs_mode', 'dark'), role: L('cs_role', 'public'), dept: L('cs_dept', 'all'), cart: L('cs_cart', []),
  apply() { const d = document.documentElement.dataset; d.theme = this.theme; d.mode = this.mode },
  setTheme(t) { this.theme = t; S('cs_theme', t); this.apply() },
  setMode(m) { this.mode = m; S('cs_mode', m); this.apply() },
  setAuth(r, d = 'all') { this.role = r; this.dept = d; S('cs_role', r); S('cs_dept', d); emit('auth') },
  add(id) { const l = this.cart.find(x => x.id === id); l ? l.q++ : this.cart.push({ id, q: 1 }); this.save() },
  qty(id, n) { const l = this.cart.find(x => x.id === id); if (!l) return; l.q += n; if (l.q <= 0) this.cart = this.cart.filter(x => x !== l); this.save() },
  save() { S('cs_cart', this.cart); emit('cart') },
  clear() { this.cart = []; this.save() },
  orders() { return L('cs_orders', []) }, oos() { return L('cs_oos', []) }, log() { return L('cs_log', []) },
  addLog(text) { const l = this.log(); l.unshift({ ts: Date.now(), by: this.role === 'public' ? 'customer' : `${this.role}/${this.dept}`, text }); S('cs_log', l.slice(0, 100)) },
  addOrder(o) { const l = this.orders(); l.unshift({ id: 'CS' + Date.now().toString(36).toUpperCase(), ts: Date.now(), status: 'new', ...o }); S('cs_orders', l); this.addLog(`New order ${l[0].id} (${kes(o.total)})`); emit('data'); return l[0].id },
  setStatus(id, s) { const l = this.orders(), o = l.find(x => x.id === id); if (!o) return; o.status = s; S('cs_orders', l); this.addLog(`Order ${id} marked ${s}`); emit('data') },
  toggleOos(id) { const s = this.oos(), i = s.indexOf(id); i < 0 ? s.push(id) : s.splice(i, 1); S('cs_oos', s); this.addLog(`${id} ${i < 0 ? 'sold out' : 'back in stock'}`); emit('data') }
};
