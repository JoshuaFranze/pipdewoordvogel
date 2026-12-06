// Spel 1: verbinden. Sleep een lijn van het plaatje naar het goede woord.
import { registreer } from './scherm.js';
import { maakPlaatjeKaart, maakWoordKaartje } from './kaart.js';
import { kiesWoorden, instellingen, registreerAntwoord } from './staat.js';
import { spreek } from './geluid.js';
import { pip } from './pip.js';
import { effect } from './effecten.js';
import { MIN_SLEEP, MINDER_BEWEGING, KLEIN_SCHERM, schud, maakTimers, maakHerhaalKnop, maakInstructie, rondeKlaar } from './spelhulp.js';

const NS = 'http://www.w3.org/2000/svg';
const KLEUREN = [['#ff9f43', '#e07b12'], ['#ff7eb6', '#e0558f'], ['#a78bfa', '#7c5fd6'], ['#4aa8ff', '#2f80d6']];
const GROEN = '#34a755';
const AANTAL = 4;       // paren per ronde op tablet
const MIN_RIJ = 100;    // px: lager dan dit past een rij niet fatsoenlijk op een telefoon, dan 3 paren

let s = null; // toestand van het actieve scherm

function schudOngelijk(woorden) {
  let r = schud(woorden);
  for (let i = 0; i < 60 && r.some((w, k) => w === woorden[k]); i++) r = schud(woorden);
  if (r.every((w, k) => w === woorden[k])) r.push(r.shift());
  return r;
}

function maakPunt(kant) {
  const p = document.createElement('span');
  p.className = 'vb-punt ' + kant;
  return p;
}

/* ---------- geometrie ---------- */
// Middelpunt van het bolletje, in dezelfde pixels als de SVG-laag (die vult het veld, zonder viewBox).
// De kaarten en bolletjes krijgen in dit spel nooit een transform (schaal/draai), anders klopt de rect niet.
function puntVan(el) {
  const v = s.veld.getBoundingClientRect();
  const r = (el.querySelector('.vb-punt') || el).getBoundingClientRect();
  return { x: r.left + r.width / 2 - v.left, y: r.top + r.height / 2 - v.top };
}
function puntMuis(e) {
  const v = s.veld.getBoundingClientRect();
  return { x: e.clientX - v.left, y: e.clientY - v.top };
}
function teken(pad, a, b) {
  const k = Math.max(KLEIN_SCHERM() ? 22 : 50, Math.abs(b.x - a.x) * 0.5);
  pad.setAttribute('d', `M${a.x},${a.y} C${a.x + k},${a.y} ${b.x - k},${b.y} ${b.x},${b.y}`);
  pad._eind = b;
}
function maakPad(kleur) {
  const pad = document.createElementNS(NS, 'path');
  pad.setAttribute('class', 'vb-lijn');
  pad.setAttribute('stroke', kleur);
  s.svg.append(pad);
  return pad;
}
function herteken() {
  if (!s || !s.veld) return;
  for (const l of s.lijnen) teken(l.pad, puntVan(l.kaart), puntVan(l.doel));
}
function vindDoel(x, y) {
  for (const k of s.rechts) {
    if (k.classList.contains('klaar')) continue;
    const r = k.getBoundingClientRect();
    if (x >= r.left - 14 && x <= r.right + 14 && y >= r.top - 14 && y <= r.bottom + 14) return k;
  }
  return null;
}
function markeerDoel(doel) {
  for (const k of s.rechts) k.classList.toggle('doel', k === doel);
}

/* ---------- animaties ---------- */
function animeerEind(pad, van, naar, a, ms, klaar) {
  if (MINDER_BEWEGING() || ms <= 0) { teken(pad, a, naar); if (klaar) klaar(); return; }
  const t0 = performance.now();
  const stap = t => {
    const f = Math.min(1, Math.max(0, (t - t0) / ms));
    const e = f * f * (3 - 2 * f);
    teken(pad, a, { x: van.x + (naar.x - van.x) * e, y: van.y + (naar.y - van.y) * e });
    if (f < 1) s.timers.frame(stap); else if (klaar) klaar();
  };
  s.timers.frame(stap);
}
function terugkrimpen(pad, kaart) {
  const a = puntVan(kaart);
  animeerEind(pad, pad._eind || a, a, a, 280, () => pad.remove());
}
function wiebel(el) {
  el.classList.remove('schudt');
  void el.offsetWidth;
  el.classList.add('schudt');
  s.timers.uit(() => el.classList.remove('schudt'), 600);
}

/* ---------- antwoorden ---------- */
function goed(kaart, doel, pad) {
  const id = kaart.dataset.id;
  const a = puntVan(kaart), b = puntVan(doel);
  pad.setAttribute('stroke', GROEN);
  pad.classList.add('goed');
  animeerEind(pad, pad._eind || a, b, a, 120);
  s.lijnen.push({ kaart, doel, pad });
  kaart.classList.add('klaar'); doel.classList.add('klaar');
  kaart.classList.remove('gekozen', 'sleept'); doel.classList.remove('doel');
  effect('ting');
  const gesproken = spreek('nl', id);
  pip.blij();
  registreerAntwoord(id, true);
  if (s.lijnen.length >= s.aantal) { afloop(gesproken); return; }
  const eigen = s;
  Promise.resolve(gesproken).then(() => {
    if (s === eigen && eigen.leeft && Math.random() < 0.35) pip.zeg(Math.random() < 0.5 ? 'pip-goedzo' : 'pip-super');
  }).catch(() => {});
}

function fout(kaart, doel, pad) {
  effect('boing');
  wiebel(doel);
  pip.denk();
  registreerAntwoord(kaart.dataset.id, false);
  terugkrimpen(pad, kaart);
}

async function afloop(laatsteGeluid) {
  const eigen = s;
  eigen.vergrendeld = true;
  const ok = await rondeKlaar(eigen.timers, () => s === eigen && eigen.leeft, laatsteGeluid);
  if (ok) nieuweRonde(true);
}

/* ---------- tik-tik ---------- */
function kiesLinks(kaart) {
  const was = kaart.classList.contains('gekozen');
  s.links.forEach(k => k.classList.remove('gekozen'));
  s.gekozen = null;
  if (!was) { kaart.classList.add('gekozen'); s.gekozen = kaart; }
}
function tikRechts(kaartje) {
  const kaart = s.gekozen;
  if (!kaart || kaartje.classList.contains('klaar')) return false;
  s.gekozen = null;
  kaart.classList.remove('gekozen');
  const pad = maakPad(kaart.dataset.kleur);
  const a = puntVan(kaart), b = puntVan(kaartje);
  teken(pad, a, a);
  if (kaart.dataset.id === kaartje.dataset.id) goed(kaart, kaartje, pad);
  else animeerEind(pad, a, b, a, 160, () => fout(kaart, kaartje, pad));
  return true;
}

/* ---------- slepen ---------- */
function pijlOmlaag(e) {
  if (!s || s.vergrendeld) return;
  pip.actief();
  s.instr.stop();
  if (s.sleep || e.target.closest('.luister')) return;
  const kaart = e.target.closest('.vb-links');
  if (!kaart || kaart.classList.contains('klaar')) return;
  s.sleep = { kaart, id: e.pointerId, x0: e.clientX, y0: e.clientY, beweegt: false, pad: null };
}
function pijlBeweeg(e) {
  const d = s && s.sleep;
  if (!d || e.pointerId !== d.id) return;
  if (!d.beweegt) {
    if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < MIN_SLEEP) return;
    d.beweegt = true;
    try { d.kaart.setPointerCapture(e.pointerId); } catch (x) { /* mag falen */ }
    d.kaart.classList.add('sleept');
    s.links.forEach(k => k.classList.remove('gekozen'));
    s.gekozen = null;
    d.pad = maakPad(d.kaart.dataset.kleur);
  }
  const doel = vindDoel(e.clientX, e.clientY);
  markeerDoel(doel);
  teken(d.pad, puntVan(d.kaart), doel ? puntVan(doel) : puntMuis(e));
}
function pijlOmhoog(e) {
  const d = s && s.sleep;
  if (!d || e.pointerId !== d.id) return;
  s.sleep = null;
  markeerDoel(null);
  d.kaart.classList.remove('sleept');
  try { d.kaart.releasePointerCapture(e.pointerId); } catch (x) { /* ok */ }
  if (!d.beweegt) { if (e.type === 'pointerup') kiesLinks(d.kaart); return; }
  s.onderdruk = true;
  const eigen = s;
  s.timers.uit(() => { eigen.onderdruk = false; }, 150);
  const doel = e.type === 'pointerup' ? vindDoel(e.clientX, e.clientY) : null;
  if (doel && doel.dataset.id === d.kaart.dataset.id) goed(d.kaart, doel, d.pad);
  else if (doel) fout(d.kaart, doel, d.pad);
  else terugkrimpen(d.pad, d.kaart);
}
function klik(e) {
  if (!s) return;
  if (s.onderdruk) { e.stopPropagation(); e.preventDefault(); return; }
  if (s.vergrendeld) return;
  const kaartje = e.target.closest('.vb-rechts');
  if (kaartje && !e.target.closest('.luister')) {
    if (!tikRechts(kaartje)) kaartje.querySelector('.luister').click();
  }
}

/* ---------- ronde ---------- */
function annuleerSleep() {
  if (!s.sleep) return;
  if (s.sleep.pad) terugkrimpen(s.sleep.pad, s.sleep.kaart);
  s.sleep.kaart.classList.remove('sleept');
  s.sleep = null;
  markeerDoel(null);
}

function bouwVeld(woorden, animatie) {
  const rechts = schudOngelijk(woorden);
  s.container.replaceChildren();
  const veld = document.createElement('div');
  veld.className = 'spel vb-veld' + (animatie ? ' nieuw' : '');
  const kolL = document.createElement('div'); kolL.className = 'vb-kol';
  const kolR = document.createElement('div'); kolR.className = 'vb-kol rechts';
  kolL.style.gridTemplateRows = kolR.style.gridTemplateRows = `repeat(${woorden.length}, minmax(0, 1fr))`;
  s.links = woorden.map((w, i) => {
    const k = maakPlaatjeKaart(w);
    k.classList.add('vb-links');
    k.dataset.kleur = KLEUREN[i % KLEUREN.length][0];
    k.style.setProperty('--kleur', KLEUREN[i % KLEUREN.length][0]);
    k.style.setProperty('--kleur-d', KLEUREN[i % KLEUREN.length][1]);
    k.append(maakPunt('links'));
    return k;
  });
  s.rechts = rechts.map(w => {
    const k = maakWoordKaartje(w);
    k.classList.add('vb-rechts');
    k.prepend(maakPunt('rechts'));
    return k;
  });
  kolL.append(...s.links);
  kolR.append(...s.rechts);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'vb-lijnen');
  svg.setAttribute('aria-hidden', 'true');
  const herhaal = maakHerhaalKnop(() => { pip.actief(); s.instr.speel(); });
  veld.append(herhaal, kolL, kolR, svg);
  s.container.append(veld);
  s.aantal = woorden.length;
  Object.assign(s, { veld, svg, lijnen: [], gekozen: null, sleep: null, vergrendeld: false, onderdruk: false });
  return kolL;
}

function nieuweRonde(animatie) {
  const woorden = kiesWoorden(AANTAL, { categorieen: instellingen().categorieen });
  let kolL = bouwVeld(woorden, animatie);
  // Op een telefoon: past een rij niet (te weinig hoogte), dan maar 3 paren i.p.v. 4.
  if (KLEIN_SCHERM() && kolL.firstElementChild.getBoundingClientRect().height < MIN_RIJ) {
    kolL = bouwVeld(woorden.slice(0, AANTAL - 1), animatie);
  }
  const veld = s.veld;

  veld.addEventListener('pointerdown', pijlOmlaag);
  veld.addEventListener('click', klik, true);
  if (s.ro) s.ro.disconnect();
  if (window.ResizeObserver) {
    s.ro = new ResizeObserver(() => { annuleerSleep(); herteken(); });
    s.ro.observe(veld);
  }
  s.timers.uit(() => s.instr.speel(), animatie ? 500 : 300);
}

registreer('verbinden', {
  toon(container) {
    s = { container, leeft: true, timers: maakTimers(), instr: maakInstructie('pip-verbind'), ro: null, lijnen: [] };
    s.opResize = () => {
      annuleerSleep(); herteken();
      // gedraaid naar een scherm waar 4 paren niet meer passen, en nog niets verbonden: opnieuw opbouwen met 3
      if (s.aantal === AANTAL && !s.lijnen.length && !s.vergrendeld && KLEIN_SCHERM()
          && s.links[0].getBoundingClientRect().height < MIN_RIJ) nieuweRonde(false);
    };
    window.addEventListener('pointermove', pijlBeweeg);
    window.addEventListener('pointerup', pijlOmhoog);
    window.addEventListener('pointercancel', pijlOmhoog);
    window.addEventListener('resize', s.opResize);
    window.addEventListener('orientationchange', s.opResize);
    nieuweRonde(false);
  },
  weg() {
    if (!s) return;
    s.leeft = false;
    s.instr.stop();
    s.timers.wis();
    if (s.ro) s.ro.disconnect();
    window.removeEventListener('pointermove', pijlBeweeg);
    window.removeEventListener('pointerup', pijlOmhoog);
    window.removeEventListener('pointercancel', pijlOmhoog);
    window.removeEventListener('resize', s.opResize);
    window.removeEventListener('orientationchange', s.opResize);
    s = null;
  },
});
