import { state, esc, kes } from './state.js';
import { PROP, DEPTS, ITEMS, STORY, byId } from './data.js';
export const img = n => `url(assets/img/${n}.jpg)`;
export const visible = () => ITEMS.filter(i => state.theme === 'club' || i.br.includes(state.theme));
export const depts = () => Object.keys(DEPTS).filter(k => visible().some(i => i.dept === k));
const dimg = k => { const m = DEPTS[k].img; return typeof m === 'string' ? m : (m[state.theme] || Object.values(m)[0]) };

// Add button that turns into a − 1 + stepper once the item is in the order.
export function ctl(id) {
  const i = byId(id), l = state.cart.find(x => x.id === id);
  if (state.oos().includes(id)) return '<span class="so">Sold out</span>';
  return l ? `<span class="step"><button data-act="q:${id}:-1" aria-label="Remove one ${esc(i.name)}">−</button><b>${l.q}</b><button data-act="q:${id}:1" aria-label="Add one ${esc(i.name)}">+</button></span>` : `<button class="btn sm" data-act="add:${id}" aria-label="Add ${esc(i.name)}">Add</button>`;
}
const wrap = id => `<span data-ctl="${id}">${ctl(id)}</span>`;
export const syncCtl = () => document.querySelectorAll('[data-ctl]').forEach(el => el.innerHTML = ctl(el.dataset.ctl));

export function gateway(app) {
  app.innerHTML = `<section class="split"><div class="split-top"><h1>Where to tonight?</h1><p>Two spots in Kimana. Pick one and we’ll show you what’s on.</p></div>
  ${['downtown', 'upstairs'].map(k => { const P = PROP[k], tags = Object.keys(DEPTS).filter(d => ITEMS.some(i => i.dept === d && i.br.includes(k))).map(d => `<em>${DEPTS[d].n}</em>`).join('');
    return `<button class="half" data-act="theme:${k}" data-spot="${k}"><span class="sbg" style="background-image:${img(P.gate)}"></span><span class="hin"><img class="mark" src="assets/img/${P.logo}" alt=""><strong>${P.name}</strong><span>${P.tag}</span><span class="tags">${tags}</span><span class="btn">Enter ${P.name}</span></span></button>` }).join('')}</section>`;
}

export function propHome(app, p) {
  const P = PROP[p], o = p === 'downtown' ? 'upstairs' : 'downtown', first = depts().find(d => d !== 'parking') || 'drinks';
  const scenes = STORY[p].map((s, i) => `<section class="scene ${i % 2 ? 'r' : 'l'}" id="sc-${s.id}"><span class="sbg" style="background-image:${img(s.img)}"></span><div class="sin"><div class="gl rv"><small class="kick">${s.k}</small><h2>${s.t}</h2><p>${s.p}</p>
    <div class="picks">${s.pick.map(id => { const it = byId(id); return `<div class="pick"><div><b>${esc(it.name)}</b><small>${kes(it.price)}</small></div>${wrap(id)}</div>` }).join('')}</div><a class="more" href="#/menu/${s.dept}">${s.cta}</a></div></div></section>`).join('');
  const promo = p === 'downtown' ? ['Feeling louder?', 'Upstairs has the DJ, the live band and rooms for after.'] : ['Hungry, or want a game?', 'Downtown has the kitchen, the long bar and the pool table.'];
  app.innerHTML = `<header class="hero"><span class="sbg" style="background-image:${img(P.hero)}"></span><div class="hin"><img class="mark" src="assets/img/${P.logo}" alt="Club Space ${P.name}"><h1>${P.h}</h1><p>${P.p}</p>
    <div class="cta"><a class="btn" href="#/menu/${first}">${p === 'downtown' ? 'Order food' : 'See what’s on'}</a><button class="btn ghost light" data-act="goto:sc-${STORY[p][0].id}">Follow the night</button></div></div></header>
  <div class="quick">${depts().map(k => `<a class="qk" href="#/menu/${k}"><b>${DEPTS[k].n}</b><small>${DEPTS[k].s}</small></a>`).join('')}</div>
  <nav class="dots" aria-label="Story">${STORY[p].map(s => `<button data-act="goto:sc-${s.id}" aria-label="${s.t}"><i></i></button>`).join('')}</nav>
  ${scenes}
  <section class="scene promo l"><span class="sbg" style="background-image:${img(PROP[o].hero)}"></span><div class="sin"><div class="gl rv"><h2>${promo[0]}</h2><p>${promo[1]}</p><button class="btn" data-act="theme:${o}">Go to ${PROP[o].name}</button></div></div></section>
  <footer class="foot"><b>Club Space ${P.name}</b><span>Kimana, Kajiado County</span><button class="more" data-act="theme:club">See both spots</button></footer>`;
}

export function menu(app, dept) {
  const ds = depts(); if (dept && !ds.includes(dept)) dept = null;
  const list = visible().filter(i => !dept || i.dept === dept), spot = state.theme === 'club' ? 'Club Space' : PROP[state.theme].name;
  const bg = dept ? dimg(dept) : (state.theme === 'upstairs' ? 'stage' : 'bar');
  const groups = dept === 'drinks' ? [['Beer, spirits and wine (18+)', list.filter(i => i.alc)], ['Soft drinks', list.filter(i => !i.alc)]] : dept ? [['', list]] : ds.map(d => [DEPTS[d].n, list.filter(i => i.dept === d)]);
  const row = i => `<div class="mrow ${state.oos().includes(i.id) ? 'out' : ''}"><div><b>${esc(i.name)}</b><small>${esc(i.desc)}${state.theme === 'club' ? ' · ' + (i.br.length > 1 ? 'Both spots' : PROP[i.br[0]].name) : ''}</small></div><div class="r"><span class="pr">${kes(i.price)}</span>${wrap(i.id)}</div></div>`;
  app.innerHTML = `<header class="mhead"><span class="sbg" style="background-image:${img(bg)}"></span><div class="hin"><small>${spot}</small><h1>${dept ? DEPTS[dept].n : 'Everything'}</h1><p>${dept ? DEPTS[dept].s : 'The full menu'}</p></div></header>
  <div class="tabs" role="navigation" aria-label="Menu sections"><a href="#/menu" ${!dept ? 'aria-current="true"' : ''}>All</a>${ds.map(k => `<a href="#/menu/${k}" ${dept === k ? 'aria-current="true"' : ''}>${DEPTS[k].n}</a>`).join('')}</div>
  <section class="mbody">${groups.filter(g => g[1].length).map(([t, l]) => `${t ? `<h2>${t}</h2>` : ''}<div class="rows">${l.map(row).join('')}</div>`).join('') || '<p class="muted">Nothing here yet.</p>'}</section>`;
}
