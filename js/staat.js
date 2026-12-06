// Profielen, instellingen en voortgang (localStorage).
import { WOORDEN, CATEGORIEEN } from './woorden.js';

const SLEUTEL_PROFIELEN = 'pip-profielen';
const SLEUTEL_INSTELLINGEN = 'pip-instellingen';
const ALLE_CATEGORIEEN = CATEGORIEEN.map(c => c.id);

function lees(sleutel, standaard) {
  try {
    const t = localStorage.getItem(sleutel);
    return t ? JSON.parse(t) : standaard;
  } catch (e) { return standaard; }
}
function schrijf(sleutel, waarde) {
  try { localStorage.setItem(sleutel, JSON.stringify(waarde)); } catch (e) { /* privémodus */ }
}

let lijst = lees(SLEUTEL_PROFIELEN, []);
if (!Array.isArray(lijst)) lijst = [];
let inst = Object.assign({ categorieen: ALLE_CATEGORIEEN.slice(), volume: 1 }, lees(SLEUTEL_INSTELLINGEN, {}));

export const staat = { profiel: null };

export function profielen() { return lijst; }

export function nieuwProfiel(avatarId, taal) {
  const p = {
    id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    avatar: avatarId, taal, stickers: [], spulletjes: [], voortgang: {}, rondes: 0,
  };
  lijst.push(p);
  bewaar();
  return p;
}

export function kiesProfiel(id) {
  staat.profiel = lijst.find(p => p.id === id) || null;
}

export function bewaar() { schrijf(SLEUTEL_PROFIELEN, lijst); }

export function wisProfiel(id) {
  lijst = lijst.filter(p => p.id !== id);
  if (staat.profiel && staat.profiel.id === id) staat.profiel = null;
  bewaar();
}

export function instellingen() { return inst; }

export function zetInstelling(k, v) {
  inst[k] = v;
  schrijf(SLEUTEL_INSTELLINGEN, inst);
}

export function registreerAntwoord(woordId, goed) {
  if (!staat.profiel) return;
  const v = staat.profiel.voortgang;
  const r = v[woordId] || (v[woordId] = { goed: 0, fout: 0 });
  if (goed) r.goed++; else r.fout++;
  bewaar();
}

// Gewogen keuze zonder teruglegging: lastige woorden vaker.
export function kiesWoorden(aantal, { categorieen } = {}) {
  const cats = categorieen && categorieen.length ? categorieen : inst.categorieen;
  let pool = WOORDEN.filter(w => cats.includes(w.categorie));
  if (pool.length < aantal) pool = pool.concat(WOORDEN.filter(w => !pool.includes(w)));
  const voortgang = (staat.profiel && staat.profiel.voortgang) || {};
  const gewicht = w => {
    const r = voortgang[w.id] || { goed: 0, fout: 0 };
    return Math.max(0.3, 1 + 1.5 * r.fout - 0.4 * r.goed);
  };
  const keuze = [];
  const rest = pool.slice();
  while (keuze.length < aantal && rest.length) {
    const totaal = rest.reduce((s, w) => s + gewicht(w), 0);
    let x = Math.random() * totaal;
    let i = 0;
    for (; i < rest.length - 1; i++) { x -= gewicht(rest[i]); if (x <= 0) break; }
    keuze.push(rest.splice(i, 1)[0]);
  }
  return keuze;
}
