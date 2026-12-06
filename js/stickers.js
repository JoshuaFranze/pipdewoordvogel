// Stickers verdienen, stickerboek en leerkrachtoverzicht.
import { registreer } from './scherm.js';
import { staat, profielen, bewaar } from './staat.js';
import { pip, SPULLETJES, spulletjeIcoon } from './pip.js';
import { effect, confetti } from './effecten.js';
import { WOORDEN, TALEN } from './woorden.js';

// OpenMoji-stickers (CC BY-SA 4.0), 5 thema-pagina's van 6.
export const THEMAS = [
  { id: 'dieren',    kleur: '#ff9f43', kleurD: '#e07b12', icoon: 'olifant',    stickers: ['olifant', 'giraf', 'pinguin', 'vlinder', 'dolfijn', 'bij'] },
  { id: 'ruimte',    kleur: '#a78bfa', kleurD: '#7c5fd6', icoon: 'raket',      stickers: ['raket', 'planeet', 'ufo', 'ster', 'komeet', 'alien'] },
  { id: 'eten',      kleur: '#ff7eb6', kleurD: '#e0558f', icoon: 'ijsje',      stickers: ['ijsje', 'lolly', 'taart', 'donut', 'aardbei', 'koekje'] },
  { id: 'voertuigen', kleur: '#4aa8ff', kleurD: '#2f80d6', icoon: 'brandweer', stickers: ['auto', 'tractor', 'brandweer', 'trein', 'vliegtuig', 'boot'] },
  { id: 'natuur',    kleur: '#5bd07a', kleurD: '#34a755', icoon: 'zonnebloem', stickers: ['walvis', 'octopus', 'krab', 'zonnebloem', 'regenboog', 'paddenstoel'] },
];
export const ALLE_STICKERS = THEMAS.flatMap(t => t.stickers);
const pad = id => `img/stickers/${id === 'goud' ? 'goud' : id}.svg`;
const stil = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const wacht = ms => new Promise(r => setTimeout(r, ms));

function h(tag, attrs = {}, ...kinderen) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'klasse') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const kind of kinderen.flat()) if (kind != null) e.append(kind);
  return e;
}

/* ---------------- badge op #knop-stickers ---------------- */
function werkBadge() {
  const knop = document.getElementById('knop-stickers');
  if (!knop) return;
  let badge = knop.querySelector('.badge');
  if (!badge) { badge = h('span', { klasse: 'badge', 'aria-hidden': 'true' }); knop.append(badge); }
  const n = staat.profiel ? staat.profiel.stickers.length : 0;
  badge.textContent = String(n);
  badge.style.display = n ? '' : 'none';
}
new MutationObserver(werkBadge).observe(document.body, { attributes: true, attributeFilter: ['data-scherm'] });
werkBadge();

/* ---------------- cadeau-animatie ---------------- */
const CADEAU = `<svg viewBox="0 0 200 200" aria-hidden="true">
  <ellipse cx="100" cy="186" rx="70" ry="9" fill="#000" opacity=".2"/>
  <rect x="26" y="88" width="148" height="96" rx="14" fill="#ff5fa2" stroke="#c93a82" stroke-width="6"/>
  <rect x="88" y="88" width="24" height="96" fill="#ffd23f" stroke="#e0a000" stroke-width="4"/>
  <circle cx="52" cy="120" r="5" fill="#ffc2de"/><circle cx="148" cy="146" r="5" fill="#ffc2de"/><circle cx="56" cy="160" r="4" fill="#ffc2de"/><circle cx="144" cy="112" r="4" fill="#ffc2de"/>
  <g class="deksel">
    <rect x="16" y="58" width="168" height="38" rx="14" fill="#ff7eb6" stroke="#c93a82" stroke-width="6"/>
    <rect x="88" y="58" width="24" height="38" fill="#ffd23f" stroke="#e0a000" stroke-width="4"/>
    <path d="M100 58C80 24 46 28 56 50C62 62 90 60 100 58Z" fill="#ffd23f" stroke="#e0a000" stroke-width="5" stroke-linejoin="round"/>
    <path d="M100 58C120 24 154 28 144 50C138 62 110 60 100 58Z" fill="#ffd23f" stroke="#e0a000" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="100" cy="58" r="10" fill="#ffbf1f" stroke="#e0a000" stroke-width="4"/>
  </g></svg>`;

function volgendeSticker(p) {
  for (const t of THEMAS) { // eerst de pagina afmaken waar het kind mee bezig is
    const open = t.stickers.filter(s => !p.stickers.includes(s));
    if (open.length && open.length < t.stickers.length) return open[Math.floor(Math.random() * open.length)];
  }
  const open = ALLE_STICKERS.filter(s => !p.stickers.includes(s));
  if (!open.length) return 'goud';
  const t = THEMAS.find(x => x.stickers.some(s => open.includes(s)));
  const kandidaten = t.stickers.filter(s => open.includes(s));
  return kandidaten[Math.floor(Math.random() * kandidaten.length)];
}

function vliegNaarKnop(el) {
  const knop = document.getElementById('knop-stickers');
  const r = el.getBoundingClientRect();
  const k = knop ? knop.getBoundingClientRect() : { left: 40, top: 40, width: 72, height: 72 };
  const dx = k.left + k.width / 2 - (r.left + r.width / 2);
  const dy = k.top + k.height / 2 - (r.top + r.height / 2);
  const a = el.animate([
    { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
    { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 60}px) scale(.8) rotate(160deg)`, opacity: 1, offset: .45 },
    { transform: `translate(${dx}px, ${dy}px) scale(.2) rotate(360deg)`, opacity: .9 },
  ], { duration: stil() ? 300 : 750, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' });
  return a.finished.catch(() => {});
}

export async function geefSticker() {
  const p = staat.profiel;
  if (!p) return;
  const id = volgendeSticker(p);
  const rustig = stil();

  const overlay = h('div', { klasse: 'sticker-overlay' });
  const straal = h('div', { klasse: 'straal' });
  const cadeau = h('div', { klasse: 'cadeau', html: CADEAU });
  overlay.append(straal, cadeau);
  document.body.append(overlay);
  effect('whoosh');

  // wacht op tik of 1,5 sec
  await new Promise(klaar => {
    const t = setTimeout(klaar, rustig ? 700 : 1500);
    overlay.addEventListener('pointerdown', () => { clearTimeout(t); klaar(); }, { once: true });
  });

  // openen
  overlay.classList.add('open');
  effect('feest');
  confetti();
  const groot = h('div', { klasse: 'sticker-groot' + (id === 'goud' ? '' : ' wit') }, h('img', { src: pad(id), alt: '' }));
  overlay.append(groot);
  groot.animate([
    { transform: 'translateY(70px) scale(0) rotate(-30deg)', opacity: 0 },
    { transform: 'translateY(-50px) scale(1.25) rotate(8deg)', opacity: 1, offset: .55 },
    { transform: 'translateY(0) scale(1) rotate(-4deg)', opacity: 1 },
  ], { duration: rustig ? 200 : 800, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'forwards' });

  // opslaan
  p.stickers.push(id);
  let nieuwSpul = null;
  if (p.stickers.length % 5 === 0) {
    nieuwSpul = SPULLETJES.find(s => !p.spulletjes.includes(s)) || null;
    if (nieuwSpul) p.spulletjes.push(nieuwSpul);
  }
  bewaar();

  pip.zeg('pip-sticker');
  pip.blij();
  await wacht(rustig ? 600 : 1500);

  // extra feestje bij een nieuw spulletje
  if (nieuwSpul) {
    const spul = h('div', { klasse: 'nieuw-spul', html: spulletjeIcoon(nieuwSpul) });
    overlay.append(spul);
    effect('ting');
    confetti();
    pip.zetSpulletjes(p.spulletjes);
    pip.feest();
    await wacht(rustig ? 500 : 1400);
    spul.remove();
  }

  // vliegt naar het stickerboek
  overlay.classList.add('uit');
  effect('whoosh');
  await vliegNaarKnop(groot);
  overlay.remove();
  const knop = document.getElementById('knop-stickers');
  if (knop) { knop.classList.remove('stuiter'); void knop.offsetWidth; knop.classList.add('stuiter'); setTimeout(() => knop.classList.remove('stuiter'), 800); }
  effect('plop');
  werkBadge();
}

/* ---------------- stickerboek ---------------- */
const PIJL_L = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M30 8L14 24l16 16" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PIJL_R = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 8l16 16-16 16" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

let paginaNr = 0;

registreer('stickerboek', {
  toon(c) {
    const p = staat.profiel;
    if (!p) return;
    const verdiend = new Set(p.stickers);
    const eerste = THEMAS.findIndex(t => t.stickers.some(s => !verdiend.has(s)));
    paginaNr = eerste < 0 ? 0 : eerste;

    const rij = h('div', { klasse: 'spul-rij' });
    SPULLETJES.forEach(s => {
      const heeft = p.spulletjes.includes(s);
      rij.append(h('button', { klasse: 'spul' + (heeft ? '' : ' slot'), type: 'button', 'data-spul': s, 'aria-label': s, html: spulletjeIcoon(s),
        onclick: ev => { if (heeft) { effect('plop'); pip.blij(); ev.currentTarget.classList.remove('nieuw'); void ev.currentTarget.offsetWidth; ev.currentTarget.classList.add('nieuw'); } else effect('boing'); } }));
    });

    const midden = h('div', { klasse: 'boek-midden' });
    const boek = h('div', { klasse: 'boek' }, rij, midden);

    const teken = (richting = 0) => {
      const t = THEMAS[paginaNr];
      const links = h('button', { klasse: 'blader', type: 'button', id: 'blader-links', 'aria-label': 'vorige', html: PIJL_L, onclick: () => ga(-1) });
      const rechts = h('button', { klasse: 'blader', type: 'button', id: 'blader-rechts', 'aria-label': 'volgende', html: PIJL_R, onclick: () => ga(1) });
      if (paginaNr === 0) links.disabled = true;
      if (paginaNr === THEMAS.length - 1) rechts.disabled = true;
      const plekken = h('div', { klasse: 'plekken' }, t.stickers.map((s, i) => {
        const heeft = verdiend.has(s);
        const scheef = ((i * 37 + paginaNr * 11) % 9) - 4;
        const el = h('button', { klasse: 'plek ' + (heeft ? 'vol' : 'leeg'), type: 'button', 'data-sticker': s, 'aria-label': heeft ? s : 'nog niet',
          style: `--scheef:${scheef}deg`, onclick: () => {
            if (!heeft) { effect('boing'); return; }
            effect('plop'); el.classList.remove('wiebel'); void el.offsetWidth; el.classList.add('wiebel');
          } }, h('img', { src: pad(s), alt: '', draggable: 'false' }));
        return el;
      }));
      const teller = h('div', { klasse: 'pagina-teller' }, THEMAS.map((_, i) => h('i', { klasse: i === paginaNr ? 'nu' : '' })));
      const pagina = h('div', { klasse: 'pagina' + (richting < 0 ? ' terug' : ''), 'data-pagina': t.id, style: `--kleur:${t.kleur};--kleur-d:${t.kleurD}` },
        h('div', { klasse: 'pagina-kop' }, h('img', { src: pad(t.icoon), alt: '' }), teller), plekken);
      // swipe
      let x0 = null;
      pagina.addEventListener('pointerdown', e => { x0 = e.clientX; });
      pagina.addEventListener('pointerup', e => { if (x0 != null && Math.abs(e.clientX - x0) > 60) ga(e.clientX < x0 ? 1 : -1); x0 = null; });
      pagina.addEventListener('pointercancel', () => { x0 = null; });
      midden.replaceChildren(links, pagina, rechts);
    };
    const ga = d => {
      const n = Math.max(0, Math.min(THEMAS.length - 1, paginaNr + d));
      if (n === paginaNr) return;
      paginaNr = n; effect('whoosh'); teken(d);
    };
    teken();
    c.append(boek);
  },
});

/* ---------------- leerkrachtoverzicht ---------------- */
export function toonOverzicht(el) {
  const lijst = profielen();
  if (!lijst.length) { el.append(h('p', { klasse: 'leeg' }, 'Er zijn nog geen profielen.')); return; }
  const naam = id => (WOORDEN.find(w => w.id === id) || { nl: id }).nl;
  for (const p of lijst) {
    const rijen = Object.entries(p.voortgang || {}).map(([id, v]) => ({ id, goed: v.goed || 0, fout: v.fout || 0 }))
      .sort((a, b) => (b.fout - b.goed) - (a.fout - a.goed) || b.fout - a.fout);
    const lastig = new Set(rijen.filter(r => r.fout > 0 && r.fout >= r.goed / 2).slice(0, 3).map(r => r.id));
    const nog = WOORDEN.length - rijen.length;
    const tabel = h('table', { klasse: 'ov-tabel' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Woord'), h('th', { klasse: 'getal' }, 'Goed'), h('th', { klasse: 'getal' }, 'Fout'))),
      h('tbody', {}, rijen.map(r => h('tr', { klasse: lastig.has(r.id) ? 'lastig' : '', 'data-woord': r.id },
        h('td', {}, naam(r.id), lastig.has(r.id) ? h('span', { klasse: 'vlag' }, 'lastig') : null),
        h('td', { klasse: 'getal goed' }, String(r.goed)), h('td', { klasse: 'getal fout' }, String(r.fout))))));
    el.append(h('div', { klasse: 'ov-kind', 'data-profiel': p.id },
      h('div', { klasse: 'ov-kop' }, h('img', { src: `img/avatar/${p.avatar}.svg`, alt: '' }), h('b', {}, p.avatar),
        h('span', {}, `Thuistaal: ${TALEN[p.taal] ? TALEN[p.taal].naam : p.taal}`), h('span', {}, `Rondes: ${p.rondes || 0}`),
        h('span', {}, `Stickers: ${p.stickers.length}`), h('span', {}, `Spulletjes voor Pip: ${p.spulletjes.length}`)),
      rijen.length ? tabel : h('p', {}, 'Nog geen woorden geoefend.'),
      rijen.length && nog > 0 ? h('p', {}, `Nog niet geoefend: ${nog} woorden.`) : null));
  }
}

werkBadge();
