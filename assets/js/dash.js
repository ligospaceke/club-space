import { state, esc, kes } from './state.js';
import { DEPTS, ITEMS, byId } from './data.js';
import { login, DEMO, DEPT_KEYS } from './api.js';
let view = null;
const fmt = ts => new Date(ts).toLocaleString('en-KE', { dateStyle: 'short', timeStyle: 'short' });
const NEXT = { new: ['accepted', 'Accept'], accepted: ['done', 'Mark done'] };
const empty = t => `<p class="muted">${t}</p>`;

export function renderGate(app) {
  if (state.role !== 'public') { location.hash = '#/dashboard'; return }
  app.innerHTML = `<section class="page gate"><form class="panel" id="gf"><h1>Staff sign in</h1><p class="muted">For Club Space staff and the owner.</p>
  <label>Email<input id="em" type="email" autocomplete="username" required></label><label>Password<input id="pw" type="password" autocomplete="current-password" required></label>
  <p class="err" id="gm" hidden></p><button class="btn" id="gb">Sign in</button>
  ${DEMO ? `<p class="muted small">Demo logins: owner@clubspace.co.ke / owner123, or ${DEPT_KEYS[0]}@clubspace.co.ke / ${DEPT_KEYS[0]}123. Replace before launch.</p>` : ''}</form></section>`;
  app.querySelector('#gf').onsubmit = async e => {
    e.preventDefault(); const b = app.querySelector('#gb'), m = app.querySelector('#gm'); b.disabled = true; m.hidden = true;
    const r = await login(app.querySelector('#em').value, app.querySelector('#pw').value);
    if (r?.ok) { state.setAuth(r.role, r.dept); location.hash = '#/dashboard' } else { m.textContent = r?.message || 'Sign in failed. Try again.'; m.hidden = false; b.disabled = false }
  };
}

export function renderDash(app) {
  if (state.role === 'public') { location.hash = '#/gate'; return }
  const ceo = state.role === 'ceo', d = state.dept;
  const tabs = ceo ? [['overview', 'Overview'], ['orders', 'Orders'], ['activity', 'Activity']] : [['orders', 'Orders'], ['stock', 'Stock']];
  if (!tabs.some(t => t[0] === view)) view = tabs[0][0];
  const all = state.orders(), mine = all.filter(o => ceo || o.items.some(i => i.dept === d));
  const lines = o => o.items.filter(i => ceo || i.dept === d);
  const row = o => { const n = NEXT[o.status]; return `<div class="drow"><div class="grow"><b>${esc(lines(o).map(i => `${i.q}× ${i.name}`).join(', '))}</b> <span class="pill">${esc(o.status)}</span><br><small>${esc(o.id)} · ${fmt(o.ts)} · ${esc(o.phone)}${o.note ? ' · ' + esc(o.note) : ''}</small></div><b>${kes(lines(o).reduce((a, i) => a + i.q * i.price, 0))}</b>${n ? `<button class="btn sm" data-act="${n[0]}" data-id="${esc(o.id)}">${n[1]}</button>` : ''}</div>` };
  const card = (t, inner) => `<div class="panel"><h2>${t}</h2>${inner}</div>`;
  const byDept = {}; all.forEach(o => o.items.forEach(i => byDept[i.dept] = (byDept[i.dept] || 0) + i.q * i.price));
  const max = Math.max(1, ...Object.values(byDept)), open = mine.filter(o => o.status !== 'done'), done = mine.filter(o => o.status === 'done');
  const total = all.reduce((a, o) => a + o.total, 0), oos = state.oos();
  const act = state.log().slice(0, 30).map(l => `<div class="drow"><div class="grow">${esc(l.text)}<br><small>${fmt(l.ts)} · ${esc(l.by)}</small></div></div>`).join('') || empty('No activity yet.');
  const V = {
    overview: `<div class="metrics"><div class="panel"><small>Total revenue</small><b class="big">${kes(total)}</b></div><div class="panel"><small>Open orders</small><b class="big">${all.filter(o => o.status !== 'done').length}</b></div><div class="panel"><small>All orders</small><b class="big">${all.length}</b></div></div>` +
      card('Revenue by department', Object.entries(byDept).map(([k, v]) => `<div class="bar"><span>${esc(DEPTS[k].n)}</span><i style="width:${Math.max(4, v / max * 100)}%"></i><b>${kes(v)}</b></div>`).join('') || empty('No revenue yet. Paid orders show up here.')),
    orders: card(`Open orders (${open.length})`, open.map(row).join('') || empty('No open orders. New payments appear here.')) + card(`Done (${done.length})`, done.slice(0, 10).map(row).join('') || empty('Nothing done yet.')),
    stock: card('Stock', ITEMS.filter(i => i.dept === d).map(i => `<div class="drow"><span class="grow">${esc(i.name)}</span><button class="btn sm ghost" data-stock="${i.id}">${oos.includes(i.id) ? 'Back in stock' : 'Mark sold out'}</button></div>`).join('') || empty('No items for this department.')),
    activity: card('Recent activity', act)
  };
  app.innerHTML = `<section class="page dash"><div class="dtop"><h1>${ceo ? 'Owner' : esc(DEPTS[d].n)}</h1><div class="tabs" role="tablist">${tabs.map(t => `<button role="tab" aria-selected="${view === t[0]}" data-view="${t[0]}">${t[1]}</button>`).join('')}</div><button class="btn sm ghost" id="lo">Sign out</button></div>${V[view]}</section>`;
  app.querySelectorAll('[data-view]').forEach(b => b.onclick = () => { view = b.dataset.view; renderDash(app) });
  app.querySelectorAll('[data-act]').forEach(b => b.onclick = () => state.setStatus(b.dataset.id, b.dataset.act));
  app.querySelectorAll('[data-stock]').forEach(b => b.onclick = () => state.toggleOos(b.dataset.stock));
  app.querySelector('#lo').onclick = () => { state.setAuth('public', 'all'); location.hash = '#/' };
}
