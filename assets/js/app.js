import { state, esc, kes, on } from './state.js';
import { PROP, DEPTS, byId } from './data.js';
import { stkPush, normalisePhone } from './api.js';
import { renderDash, renderGate } from './dash.js';
import { gateway, propHome, menu, depts, syncCtl } from './views.js';

const $ = s => document.querySelector(s), app = $('#app'), nav = $('#nav'), side = $('#side'), cart = $('#cart'), loader = $('#loader'), scrim = $('#scrim'), obar = $('#obar');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const VARS = { club: ['#FF2E93', '#FF8A1F'], downtown: ['#FF8A1F', '#19C3B5'], upstairs: ['#FF2E93', '#B15CFF'] };
const I = { sun: '<path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/><circle cx="12" cy="12" r="4"/>', moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>', bag: '<path d="M5 8h14l-1.2 11H6.2zM9 8a3 3 0 0 1 6 0"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>' };
const svg = p => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const hash = () => location.hash || '#/';

/* ---------- nav (desktop) and drawer (mobile) ---------- */
function links() {
  const p = state.theme; if (p === 'club') return [];
  return [['#/', 'Home'], ...depts().map(k => ['#/menu/' + k, DEPTS[k].n])];
}
const seg = cls => `<div class="${cls}" role="group" aria-label="Choose your spot">${['downtown', 'upstairs'].map(k => `<button data-act="theme:${k}" aria-pressed="${state.theme === k}"><i class="dot d-${k}"></i>${PROP[k].name}</button>`).join('')}</div>`;
const modeBtn = `<button class="icon" data-act="mode" aria-label="${state.mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}">${svg(state.mode === 'dark' ? I.sun : I.moon)}</button>`;
function renderNav() {
  const h = hash(), a = ([href, l]) => `<a href="${href}" ${h === href ? 'class="on" aria-current="page"' : ''}>${l}</a>`;
  nav.innerHTML = `<button class="icon hamb" data-act="menu" aria-label="Open menu">${svg(I.menu)}</button><a class="logo" href="#/">Club Space${state.theme !== 'club' ? `<span class="spot">${PROP[state.theme].name}</span>` : ''}</a>
  <nav class="links" aria-label="Pages">${links().map(a).join('')}</nav>
  <div class="tools">${seg('seg2')}${modeBtn}<button class="icon" data-act="cart" aria-label="Open your order">${svg(I.bag)}<span class="count" data-count>0</span></button></div>`;
  const n = state.cart.reduce((s, l) => s + l.q, 0); nav.querySelector('[data-count]').textContent = n;
  const sh = ['', 'gate', 'dashboard'].includes(h.replace(/^#\/?/, '').split('/')[0]) && h.replace(/^#\/?/, '') !== '' ? 1 : 0;
  nav.classList.toggle('solid', scrollY > 40 || sh);
}
function renderSide() {
  const h = hash(), ls = links(), staff = state.role === 'public' ? ['#/gate', 'Staff sign in'] : ['#/dashboard', 'Staff dashboard'];
  side.innerHTML = `<div class="shead"><b class="logo">Club Space</b><button class="icon" data-act="close" aria-label="Close menu">${svg('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div>
  <nav class="snav" aria-label="Pages">${(ls.length ? ls : [['#/', 'Choose your spot']]).map(([href, l]) => `<a href="${href}" ${h === href ? 'class="on"' : ''}>${l}</a>`).join('')}</nav>
  <div class="sgrp"><span class="lbl">Your spot</span>${seg('seg2 v')}${state.theme !== 'club' ? '<button class="mode" data-act="theme:club">See both spots</button>' : ''}<button class="mode" data-act="mode">${state.mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}</button></div>
  <a class="staff" href="${staff[0]}">${staff[1]}</a>`;
}

/* ---------- order panel ---------- */
const lines = () => state.cart.map(l => ({ ...byId(l.id), q: l.q })).filter(l => l.name);
function renderCart() {
  const ls = lines(), total = ls.reduce((a, l) => a + l.q * l.price, 0), alc = ls.some(l => l.alc), n = ls.reduce((a, l) => a + l.q, 0);
  document.querySelectorAll('[data-count]').forEach(c => c.textContent = n);
  obar.classList.toggle('on', n > 0); obar.innerHTML = `<button class="btn wide" data-act="cart">View order · ${n} ${n === 1 ? 'item' : 'items'} · ${kes(total)}</button>`;
  cart.innerHTML = `<div class="chead"><h2>Your order</h2><button class="icon" data-act="close" aria-label="Close your order">${svg('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div>
  <div class="clines">${ls.map(l => `<div class="cl"><div class="grow"><b>${esc(l.name)}</b><br><small>${kes(l.price)} each</small></div><div class="qty"><button data-act="q:${l.id}:-1" aria-label="Remove one ${esc(l.name)}">−</button><span>${l.q}</span><button data-act="q:${l.id}:1" aria-label="Add one ${esc(l.name)}">+</button></div></div>`).join('') || '<p class="muted">Your order is empty. Pick something from the menu and it shows up here.</p>'}</div>
  ${ls.length ? `<form class="cform" id="cf"><div class="tot"><span>Total</span><b>${kes(total)}</b></div><label>M-Pesa number<input id="ph" inputmode="tel" placeholder="0712 345 678" autocomplete="tel" required></label>
  <label>Table, room or car number (optional)<input id="nt" maxlength="40"></label>${alc ? '<label class="chk"><input type="checkbox" id="age" required> I am 18 or older</label>' : ''}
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

/* ---------- routing ---------- */
const R = { '': () => state.theme === 'club' ? gateway(app) : propHome(app, state.theme), menu: a => menu(app, a), gate: () => renderGate(app), dashboard: () => renderDash(app) };
function route() {
  const [r, a] = hash().replace(/^#\/?/, '').split('/');
  document.body.dataset.route = r || 'home'; (R[r] || R[''])(a); renderNav(); renderSide(); closePanels(); syncCtl();
  if (!reduce) app.firstElementChild?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: 'ease-out' });
  scrollTo(0, 0); fx(); onScroll();
}
function switchTheme(t) {
  if (t === state.theme) return closePanels();
  const [v1, v2] = VARS[t]; loader.style.setProperty('--a1', v1); loader.style.setProperty('--a2', v2);
  showLoader(t === 'club' ? 'Club Space' : PROP[t].name, 800, () => {
    state.setTheme(t); const m = hash().match(/^#\/menu\/(\w+)/); let h = hash();
    if (t === 'club') h = '#/'; else if (m && !depts().includes(m[1])) h = '#/menu'; else if (hash() === '#/' ) h = '#/';
    h !== hash() ? (location.hash = h) : route();
  });
}

/* ---------- ui helpers ---------- */
function closePanels() { side.classList.remove('open'); cart.classList.remove('open'); scrim.classList.remove('on') }
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 3400) }
function showLoader(text, ms, fn) { $('#loader-text').textContent = text; loader.classList.remove('off'); setTimeout(() => { fn?.(); loader.classList.add('off') }, reduce ? 0 : ms) }
function fx() { // scenes fade in once as they come into view; reduced motion shows everything at once
  const els = document.querySelectorAll('.rv'); if (reduce || !('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('in'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: .25 }); els.forEach(e => io.observe(e));
}
function onScroll() {
  const h = document.documentElement.scrollHeight - innerHeight; $('#prog').style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
  const r = document.body.dataset.route; nav.classList.toggle('solid', scrollY > 40 || r === 'gate' || r === 'dashboard');
  if (reduce) return;
  document.querySelectorAll('.scene .sbg').forEach(b => { const q = b.parentElement.getBoundingClientRect(); if (q.bottom < 0 || q.top > innerHeight) return; b.style.transform = `translate3d(0,${(q.top + q.height / 2 - innerHeight / 2) * -.1}px,0)` });
}
const act = {
  theme: x => switchTheme(x), mode: () => { state.setMode(state.mode === 'dark' ? 'light' : 'dark'); renderNav(); renderSide() },
  add: (x, y, t) => { state.add(x); t.classList.add('pop'); document.querySelectorAll('[data-count]').forEach(c => { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump') }) },
  q: (x, y) => state.qty(x, +y), cart: () => { cart.classList.add('open'); scrim.classList.add('on'); side.classList.remove('open') },
  close: closePanels, menu: () => { side.classList.add('open'); scrim.classList.add('on') },
  goto: x => document.getElementById(x)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
};
document.addEventListener('click', e => { const t = e.target.closest('[data-act]'); if (!t) return; const [a, x, y] = t.dataset.act.split(':'); act[a]?.(x, y, t) });
scrim.onclick = closePanels;
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePanels() });
document.addEventListener('submit', e => { if (e.target.id === 'cf') pay(e) });
addEventListener('scroll', onScroll, { passive: true }); addEventListener('hashchange', route);
on('cart', () => { renderCart(); syncCtl(); renderNav() }); on('data', route); on('auth', () => { renderNav(); renderSide(); route() });

state.apply(); renderCart(); route(); showLoader(state.theme === 'club' ? 'Club Space' : PROP[state.theme].name, 900);
