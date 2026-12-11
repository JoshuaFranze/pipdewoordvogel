// Pip de Woordvogel - start, profielkeuze, taalkeuze, spelkeuze, instellingen.
import { TALEN, THUISTALEN, CATEGORIEEN } from './woorden.js';
import { ontgrendel, spreek, zetVolume } from './geluid.js';
import { staat, profielen, nieuwProfiel, kiesProfiel, wisProfiel, instellingen, zetInstelling, bewaar } from './staat.js';
import { registreer, toon } from './scherm.js';
import { pip } from './pip.js';
import { toonOverzicht } from './stickers.js'; // registreert ook 'stickerboek'
import './verbinden.js';                          // registreert 'verbinden'
import './sorteren.js';                           // registreert 'sorteren'

const AVATARS = ['hond', 'kat', 'konijn', 'vos', 'beer', 'panda', 'kikker', 'leeuw', 'tijger', 'eenhoorn', 'uil', 'schildpad'];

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
const avatarImg = id => h('img', { src: `img/avatar/${id}.svg`, alt: '', draggable: 'false' });

const PLUS_SVG = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 18v64M18 50h64" stroke="#34a755" stroke-width="16" stroke-linecap="round"/></svg>';
const TERUG_SVG = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M30 8L14 24l16 16" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function gezicht(kleur, soort) {
  const mond = {
    1: '<path d="M30 68c6 14 34 14 40 0z" fill="#7a2e2e"/><path d="M38 76c4 4 20 4 24 0" stroke="#ff7b7b" stroke-width="6" stroke-linecap="round" fill="none"/>',
    2: '<path d="M30 66c8 16 32 16 40 0" stroke="#7a2e2e" stroke-width="6" stroke-linecap="round" fill="none"/>',
    3: '<ellipse cx="50" cy="72" rx="12" ry="9" fill="#7a2e2e"/>',
    4: '<path d="M28 64h44c0 18-10 26-22 26S28 82 28 64z" fill="#7a2e2e"/><path d="M39 82c7 6 15 6 22 0" stroke="#ff7b7b" stroke-width="5" stroke-linecap="round" fill="none"/>',
  }[soort];
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="${kleur}" stroke="rgba(0,0,0,.15)" stroke-width="3"/>
    <circle cx="35" cy="40" r="7" fill="#2b3a55"/><circle cx="65" cy="40" r="7" fill="#2b3a55"/><circle cx="37" cy="38" r="2.5" fill="#fff"/><circle cx="67" cy="38" r="2.5" fill="#fff"/>
    <circle cx="24" cy="58" r="6" fill="#ff8aa0" opacity=".6"/><circle cx="76" cy="58" r="6" fill="#ff8aa0" opacity=".6"/>${mond}</svg>`;
}
const GEZICHTEN = { tr: gezicht('#ffcf4a', 1), ar: gezicht('#8fe39f', 2), pt: gezicht('#7cc4ff', 3), en: gezicht('#c4b0ff', 4) };

/* ---------------- navigatie ---------------- */
function ga(naam, opties) {
  if (!staat.profiel && naam !== 'profiel' && naam !== 'instellingen') naam = 'profiel';
  toon(naam, opties);
}

function kies(id) {
  kiesProfiel(id);
  pip.zetSpulletjes((staat.profiel && staat.profiel.spulletjes) || []);
  ga('start');
}

/* ---------------- scherm: profiel ---------------- */
registreer('profiel', {
  toon(c) {
    const lijst = profielen();
    if (!lijst.length) { kiesDier(c); return; }
    toonProfielen(c);
  },
});

function toonProfielen(c) {
  pip.zeg('pip-kies');
  c.replaceChildren(h('div', { klasse: 'profiel-scherm' },
    h('div', { klasse: 'rooster' },
      profielen().map(p => h('button', { klasse: 'avatar-knop', type: 'button', 'aria-label': 'ik', 'data-profiel': p.id, onclick: () => kies(p.id) }, avatarImg(p.avatar))),
      h('button', { klasse: 'avatar-knop plus', type: 'button', id: 'nieuw-profiel', 'aria-label': 'nieuw', html: PLUS_SVG, onclick: () => kiesDier(c) }),
    )));
}

function kiesDier(c) {
  pip.zeg('pip-kies');
  const terug = profielen().length
    ? h('button', { klasse: 'ronde-knop terug-knop', type: 'button', 'aria-label': 'terug', html: TERUG_SVG, onclick: () => toonProfielen(c) })
    : null;
  c.replaceChildren(h('div', { klasse: 'profiel-scherm' }, terug,
    h('div', { klasse: 'rooster', style: 'max-width:820px' },
      AVATARS.map(a => h('button', { klasse: 'avatar-knop kleiner', type: 'button', 'data-avatar': a, onclick: () => kiesTaal(c, a) }, avatarImg(a))))));
}

function kiesTaal(c, avatar) {
  let bezig = false;
  const terug = h('button', { klasse: 'ronde-knop terug-knop', type: 'button', 'aria-label': 'terug', html: TERUG_SVG, onclick: () => kiesDier(c) });
  const knoppen = THUISTALEN.map(t => {
    const knop = h('button', { klasse: `taal-knop ${t}`, type: 'button', 'data-taal': t, lang: t, dir: TALEN[t].dir, onclick: async () => {
      if (bezig) return;
      bezig = true;
      knop.classList.add('gekozen');
      await Promise.race([spreek(t, 'hallo'), new Promise(r => setTimeout(r, 1800))]);
      const p = nieuwProfiel(avatar, t);
      kies(p.id);
    } }, h('span', { html: GEZICHTEN[t] }), h('span', { klasse: 'taalnaam' }, TALEN[t].naam));
    return knop;
  });
  c.replaceChildren(h('div', { klasse: 'profiel-scherm' }, terug, h('div', { klasse: 'taal-rij' }, knoppen)));
}

/* ---------------- scherm: start ---------------- */
const SVG_VERBINDEN = `<svg viewBox="0 0 200 200" aria-hidden="true">
  <rect x="8" y="26" width="66" height="66" rx="16" fill="#fff4e0" stroke="#ff9f43" stroke-width="5"/>
  <rect x="8" y="108" width="66" height="66" rx="16" fill="#ffe9f3" stroke="#ff7eb6" stroke-width="5"/>
  <image href="img/woorden/vis.svg" x="14" y="32" width="54" height="54"/>
  <image href="img/woorden/appel.svg" x="14" y="114" width="54" height="54"/>
  <rect x="126" y="26" width="66" height="66" rx="16" fill="#fff" stroke="#4aa8ff" stroke-width="5"/>
  <rect x="126" y="108" width="66" height="66" rx="16" fill="#fff" stroke="#4aa8ff" stroke-width="5"/>
  <rect x="136" y="48" width="46" height="9" rx="4.5" fill="#4aa8ff"/><rect x="136" y="64" width="30" height="9" rx="4.5" fill="#b9d9ff"/>
  <rect x="136" y="130" width="46" height="9" rx="4.5" fill="#4aa8ff"/><rect x="136" y="146" width="30" height="9" rx="4.5" fill="#b9d9ff"/>
  <path d="M76 59C100 59 100 141 124 141" fill="none" stroke="#5bd07a" stroke-width="9" stroke-linecap="round"/>
  <path d="M76 141C100 141 100 59 124 59" fill="none" stroke="#a78bfa" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 16"/>
  <circle cx="76" cy="59" r="7" fill="#5bd07a"/><circle cx="124" cy="141" r="7" fill="#5bd07a"/></svg>`;
const SVG_SORTEREN = `<svg viewBox="0 0 200 200" aria-hidden="true">
  <image href="img/woorden/appel.svg" x="26" y="14" width="56" height="56" transform="rotate(-12 54 42)"/>
  <image href="img/woorden/kaas.svg" x="112" y="26" width="52" height="52" transform="rotate(14 138 52)"/>
  <image href="img/woorden/peer.svg" x="70" y="56" width="56" height="56"/>
  <path d="M26 100h148l-14 74q-3 14-17 14H57q-14 0-17-14z" fill="#d99a52" stroke="#a96a2a" stroke-width="5" stroke-linejoin="round"/>
  <path d="M34 130h132M40 156h120" stroke="#a96a2a" stroke-width="4" opacity=".55"/>
  <path d="M70 102l8 82M100 102v86M130 102l-8 82" stroke="#a96a2a" stroke-width="4" opacity=".55"/>
  <rect x="18" y="92" width="164" height="20" rx="10" fill="#e7b169" stroke="#a96a2a" stroke-width="5"/>
  <circle cx="100" cy="150" r="27" fill="#fff" stroke="#a96a2a" stroke-width="4"/>
  <image href="img/categorie/eten.svg" x="76" y="126" width="48" height="48"/></svg>`;

registreer('start', {
  toon(c) {
    const p = staat.profiel;
    c.append(h('div', { klasse: 'start' },
      h('button', { klasse: 'avatar-klein', type: 'button', id: 'avatar-klein', 'aria-label': 'wie ben jij', onclick: () => { staat.profiel = null; ga('profiel'); } }, avatarImg(p.avatar)),
      h('div', { klasse: 'spelknoppen' },
        h('button', { klasse: 'spelknop verbinden', type: 'button', id: 'spel-verbinden', 'aria-label': 'verbinden', html: SVG_VERBINDEN, onclick: () => ga('verbinden') }),
        h('button', { klasse: 'spelknop sorteren', type: 'button', id: 'spel-sorteren', 'aria-label': 'sorteren', html: SVG_SORTEREN, onclick: () => ga('sorteren') })),
      h('p', { klasse: 'naamsvermelding' }, 'Plaatjes: OpenMoji (openmoji.org), licentie CC BY-SA 4.0')));
    pip.zeg('pip-hallo');
  },
});

/* ---------------- scherm: instellingen (leerkracht) ---------------- */
registreer('instellingen', {
  toon(c) {
    const inst = instellingen();
    const wrap = h('div', { klasse: 'instellingen' });

    // thuistaal
    const taalSec = h('section', {}, h('h2', {}, 'Thuistaal van dit kind'));
    if (staat.profiel) {
      const rij = h('div', { klasse: 'keuze-rij' });
      for (const t of THUISTALEN) {
        const k = h('button', { klasse: 'keuze', type: 'button', 'data-taal': t, 'aria-pressed': String(staat.profiel.taal === t), onclick: () => {
          staat.profiel.taal = t; bewaar();
          rij.querySelectorAll('.keuze').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.taal === t)));
        } }, TALEN[t].naam);
        rij.append(k);
      }
      taalSec.append(rij);
    } else {
      taalSec.append(h('p', {}, 'Kies eerst een kind (profiel) om de thuistaal te wijzigen.'));
    }

    // categorieën
    const catSec = h('section', {}, h('h2', {}, "Categorieën in de spellen"));
    const catRij = h('div', { klasse: 'keuze-rij twee-kolommen' });
    for (const cat of CATEGORIEEN) {
      const k = h('button', { klasse: 'keuze', type: 'button', 'data-cat': cat.id, 'aria-pressed': String(inst.categorieen.includes(cat.id)), onclick: () => {
        const nu = instellingen().categorieen.slice();
        const i = nu.indexOf(cat.id);
        if (i >= 0) { if (nu.length <= 2) return; nu.splice(i, 1); } else nu.push(cat.id);
        zetInstelling('categorieen', nu);
        catRij.querySelectorAll('.keuze').forEach(x => x.setAttribute('aria-pressed', String(nu.includes(x.dataset.cat))));
      } }, h('img', { src: cat.plaatje, alt: '' }), cat.nl);
      catRij.append(k);
    }
    catSec.append(h('p', {}, 'Minimaal twee categorieën blijven aan.'), catRij);

    // volume
    const slider = h('input', { type: 'range', min: '0', max: '1', step: '0.05', value: String(inst.volume), 'aria-label': 'volume',
      oninput: () => { zetVolume(slider.value); zetInstelling('volume', Number(slider.value)); },
      onchange: () => spreek('nl', 'pip-goedzo') });
    const volSec = h('section', {}, h('h2', {}, 'Volume'), slider);

    // profielen wissen
    const profSec = h('section', {}, h('h2', {}, 'Profielen'));
    const vulProfielen = () => {
      profSec.querySelectorAll('.profiel-regel, .leeg').forEach(x => x.remove());
      if (!profielen().length) profSec.append(h('p', { klasse: 'leeg' }, 'Er zijn nog geen profielen.'));
      for (const p of profielen()) {
        profSec.append(h('div', { klasse: 'profiel-regel' }, avatarImg(p.avatar),
          h('span', { klasse: 'naam' }, `${p.avatar} (${TALEN[p.taal].naam}), ${p.stickers.length} stickers`),
          h('button', { klasse: 'knop rood', type: 'button', 'data-wis': p.id, onclick: () => {
            if (!confirm(`Profiel "${p.avatar}" wissen, inclusief stickers en voortgang?`)) return;
            wisProfiel(p.id);
            vulProfielen();
            if (!staat.profiel) taalSec.replaceChildren(h('h2', {}, 'Thuistaal van dit kind'), h('p', {}, 'Kies eerst een kind (profiel) om de thuistaal te wijzigen.'));
          } }, 'Wissen')));
      }
    };
    vulProfielen();

    // overzicht voortgang
    const overzicht = h('section', { id: 'overzicht' }, h('h2', {}, 'Voortgang per kind'));
    toonOverzicht(overzicht);

    const klaar = h('button', { klasse: 'knop groen', type: 'button', id: 'instellingen-klaar', onclick: () => ga(staat.profiel ? 'start' : 'profiel') }, 'Klaar');
    wrap.append(taalSec, catSec, volSec, profSec, overzicht, h('div', {}, klaar));
    c.append(wrap);
  },
});

/* ---------------- opstarten ---------------- */
function koppelTandwiel() {
  const knop = document.getElementById('knop-instellingen');
  let timer = null;
  const start = e => {
    e.preventDefault();
    if (timer) return;
    knop.classList.add('bezig');
    timer = setTimeout(() => { timer = null; knop.classList.remove('bezig'); ga('instellingen'); }, 2000);
  };
  const stop = () => { clearTimeout(timer); timer = null; knop.classList.remove('bezig'); };
  knop.addEventListener('pointerdown', start);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => knop.addEventListener(n, stop));
  knop.addEventListener('contextmenu', e => e.preventDefault());
}

function opstarten() {
  document.addEventListener('pointerdown', () => ontgrendel(), { capture: true });
  zetVolume(instellingen().volume);
  pip.maak(document.getElementById('pip-hoek'));
  document.getElementById('knop-thuis').addEventListener('click', () => ga('start'));
  document.getElementById('knop-stickers').addEventListener('click', () => ga('stickerboek'));
  koppelTandwiel();
  ga('profiel');
}

opstarten();
