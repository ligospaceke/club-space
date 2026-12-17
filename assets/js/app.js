import { state, esc, kes, on } from './state.js';
import { BRANCH, DEPTS, ITEMS, byId } from './data.js';
import { stkPush, normalisePhone } from './api.js';
import { renderDash, renderGate } from './dash.js';

const $ = s => document.querySelector(s), app = $('#app'), side = $('#side'), cart = $('#cart'), loader = $('#loader');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const visible = () => ITEMS.filter(i => state.theme === 'club' || i.br.includes(state.theme));
const soldOut = i => state.oos().includes(i.id);
const brLabel = i => i.br.length > 1 ? 'Both spots' : BRANCH[i.br[0]].name;

/* ---------- side panel ---------- */
function renderSide() {
  const h = location.hash || '#/', cnt = state.cart.reduce((a, l) => a + l.q, 0);
  const link = (href, label) => `<a href="${href}" ${h === href || (href === '#/' && h === '') ? 'class="on" aria-current="page"' : ''}>${label}</a>`;
  side.innerHTML = `<a class="brand" href="#/">CLUB SPACE</a><p class="muted small">Kimana · ${esc(BRANCH[state.theme].tag)}</p>
  <nav class="nav" aria-label="Pages">${link('#/', 'Home')}${link('#/menu', 'Everything')}${Object.entries(DEPTS).map(([k, v]) => link('#/menu/' + k, v)).join('')}</nav>
  <div class="grp"><span class="lbl">Choose your spot</span><div class="seg">${Object.entries(BRANCH).map(([k, b]) => `<button data-theme-set="${k}" aria-pressed="${state.theme === k}"><i class="dot t-${k}"></i>${b.name}</button>`).join('')}</div>
  <button class="mode" data-mode>${state.mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}</button></div>
  <button class="btn wide" data-open-cart>Your order <span class="count" data-count>${cnt}</span></button>
  <a class="staff" href="#/${state.role === 'public' ? 'gate' : 'dashboard'}">${state.role === 'public' ? 'Staff sign in' : 'Staff dashboard'}</a>`;
}

/* ---------- pages ---------- */
const card = (i, n) => { const out = soldOut(i);
  return `<article class="card ${out ? 'out' : ''}"><div class="top ${i.dept}"><span>${esc(DEPTS[i.dept])}</span>${i.alc ? '<em>18+</em>' : ''}</div><div class="bd"><h3>${esc(i.name)}</h3><p>${esc(i.desc)}</p>${state.theme === 'club' ? `<small class="tag">${brLabel(i)}</small>` : ''}<div class="ft"><b>${kes(i.price)}</b><button class="btn sm" data-add="${i.id}" ${out ? 'disabled' : ''}>${out ? 'Sold out' : 'Add'}</button></div></div></article>` };

function home() {
  const b = BRANCH[state.theme], ev = visible().filter(i => i.dept === 'events')[0];
  const words = ['Drinks', 'Food', 'Pool', 'Rooms', 'Parking', 'Live music', 'Football on big screens'];
  const run = [...words, ...words].map(w => `<span>${w}</span>`).join('');
  app.innerHTML = `<section class="page"><header class="hero"><div class="hero-bg" style="--img:url(assets/img/${b.img})"></div><div class="hero-in"><div class="eq sm" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><h1 class="h1">${esc(b.h)}</h1><p>${esc(b.p)}</p><div class="row"><a class="btn" href="#/menu">Order now</a><a class="btn ghost light" href="#/menu/events">See what’s on</a></div></div></header>
  <div class="marq" aria-hidden="true"><div>${run}</div></div>
  <section class="sec"><h2>Pick your spot</h2><div class="spots">${['downtown', 'upstairs'].map(k => `<button class="spot" data-theme-set="${k}" style="--img:url(assets/img/${BRANCH[k].img})"><span><b>${BRANCH[k].name}</b><small>${BRANCH[k].tag}</small></span></button>`).join('')}</div></section>
  <section class="sec"><h2>What you can order</h2><div class="grid">${Object.entries(DEPTS).map(([k, v]) => `<a class="dtile" href="#/menu/${k}"><b>${v}</b><small>${visible().filter(i => i.dept === k).length} items</small></a>`).join('')}</div></section>
  ${ev ? `<section class="sec"><div class="banner"><div><h2>${esc(ev.name)}</h2><p>${esc(ev.desc)} · ${kes(ev.price)}</p></div><button class="btn dark" data-add="${ev.id}">Add to order</button></div></section>` : ''}
  <footer class="foot"><b class="brand">CLUB SPACE</b><span>Kimana, Kajiado County · Downtown and Upstairs · [PHONE]</span></footer></section>`;
}

function menu(dept) {
  const list = visible().filter(i => !dept || i.dept === dept);
  app.innerHTML = `<section class="page sec"><h1>${dept ? esc(DEPTS[dept]) : 'Everything'}</h1><p class="muted">${esc(BRANCH[state.theme].name)} · ${list.length} items</p>
  <div class="chips"><a href="#/menu" ${!dept ? 'aria-current="true"' : ''}>All</a>${Object.entries(DEPTS).map(([k, v]) => `<a href="#/menu/${k}" ${dept === k ? 'aria-current="true"' : ''}>${v}</a>`).join('')}</div>
  <div class="grid">${list.map(card).join('') || '<p class="muted">Nothing here for this spot yet. Try the other one.</p>'}</div></section>`;
}

const routes = { '': home, menu, gate: () => renderGate(app), dashboard: () => renderDash(app) };
function route() {
  const [r, a] = location.hash.replace(/^#\/?/, '').split('/');
  (routes[r] || home)(a); renderSide(); closePanels();
  if (!reduce) app.firstElementChild?.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' });
  scrollTo(0, 0);
}

/* ---------- order panel ---------- */
const lines = () => state.cart.map(l => ({ ...byId(l.id), q: l.q })).filter(l => l.name);
function renderCart() {
  const ls = lines(), total = ls.reduce((a, l) => a + l.q * l.price, 0), alc = ls.some(l => l.alc), n = ls.reduce((a, l) => a + l.q, 0);
  document.querySelectorAll('[data-count]').forEach(c => c.textContent = n);
  cart.innerHTML = `<div class="chead"><h2>Your order</h2><button class="icon" data-close aria-label="Close your order">✕</button></div>
  <div class="clines">${ls.map(l => `<div class="cl"><div class="grow"><b>${esc(l.name)}</b><br><small>${kes(l.price)}</small></div><div class="qty"><button data-q="${l.id}:-1" aria-label="Remove one ${esc(l.name)}">−</button><span>${l.q}</span><button data-q="${l.id}:1" aria-label="Add one ${esc(l.name)}">+</button></div></div>`).join('') || '<p class="muted">Your order is empty. Add something from the menu.</p>'}</div>
  ${ls.length ? `<form class="cform" id="cf"><div class="tot"><span>Total</span><b>${kes(total)}</b></div>
  <label>M-Pesa number<input id="ph" inputmode="tel" placeholder="0712 345 678" autocomplete="tel" required></label>
  <label>Table, room or car number (optional)<input id="nt" maxlength="40"></label>
  ${alc ? '<label class="chk"><input type="checkbox" id="age" required> I am 18 or older</label>' : ''}
  <p class="err" id="cm" hidden></p><button class="btn wide" id="pay">Pay ${kes(total)} with M-Pesa</button></form>` : ''}`;
}
async function pay(e) {
  e.preventDefault(); const m = $('#cm'), b = $('#pay'), phone = normalisePhone($('#ph').value);
  if (!phone) { m.textContent = 'Enter a Safaricom number like 0712 345 678.'; m.hidden = false; return }
  const ls = lines(), total = ls.reduce((a, l) => a + l.q * l.price, 0); m.hidden = true; b.disabled = true; b.textContent = 'Check your phone for the M-Pesa prompt…';
  const r = await stkPush(phone, total, 'CS' + Date.now().toString(36).toUpperCase());
  if (!r?.success) { m.textContent = r?.message || 'Payment did not go through. Try again.'; m.hidden = false; b.disabled = false; b.textContent = `Pay ${kes(total)} with M-Pesa`; return }
  const id = state.addOrder({ items: ls.map(({ id, name, dept, price, q }) => ({ id, name, dept, price, q })), total, phone, note: $('#nt').value.trim(), at: state.theme });
  state.clear(); closePanels(); toast(`Order ${id} paid. We’re on it.`);
}

/* ---------- ui helpers ---------- */
const scrim = $('#scrim');
function closePanels() { side.classList.remove('open'); cart.classList.remove('open'); scrim.classList.remove('on') }
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 3200) }
function showLoader(text, ms, fn) { $('#loader-text').textContent = text; loader.classList.remove('off'); setTimeout(() => { fn?.(); loader.classList.add('off') }, reduce ? 0 : ms) }
function switchTheme(t) { if (t === state.theme) return closePanels(); showLoader(BRANCH[t].name, 750, () => { state.setTheme(t); route() }) }

document.addEventListener('click', e => {
  const t = e.target.closest('[data-theme-set],[data-mode],[data-add],[data-q],[data-open-cart],[data-close],[data-menu]'); if (!t) return;
  const d = t.dataset;
  if ('themeSet' in d) switchTheme(d.themeSet);
  else if ('mode' in d) { state.setMode(state.mode === 'dark' ? 'light' : 'dark'); renderSide() }
  else if ('add' in d) { state.add(d.add); t.classList.add('pop'); setTimeout(() => t.classList.remove('pop'), 300); document.querySelectorAll('[data-count]').forEach(c => { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump') }) }
  else if ('q' in d) { const [id, n] = d.q.split(':'); state.qty(id, +n) }
  else if ('openCart' in d) { cart.classList.add('open'); scrim.classList.add('on'); side.classList.remove('open') }
  else if ('close' in d) closePanels();
  else if ('menu' in d) { side.classList.add('open'); scrim.classList.add('on') }
});
scrim.onclick = closePanels;
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePanels() });
document.addEventListener('submit', e => { if (e.target.id === 'cf') pay(e) });
on('cart', () => { renderCart(); renderSide() }); on('data', route); on('auth', () => { renderSide(); route() });
addEventListener('hashchange', route);

state.apply(); renderCart(); route();
showLoader('Club Space', 1100);
