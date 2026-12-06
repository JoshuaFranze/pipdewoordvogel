// Gedeelde hulpjes voor de spellen (verbinden + sorteren).
import { staat, bewaar } from './staat.js';
import { spreek } from './geluid.js';
import { pip } from './pip.js';
import { confetti } from './effecten.js';
import { geefSticker } from './stickers.js';

export const MIN_SLEEP = 10; // px beweging: minder = tik, meer = sleep

// Telefoon (staand of liggend): minder kaarten per ronde zodat alles zonder scrollen past.
// Gelijk aan de media queries voor telefoons in de css.
export const KLEIN_SCHERM = () => !!(window.matchMedia &&
  matchMedia('(max-width: 600px) and (orientation: portrait), (max-height: 500px) and (orientation: landscape)').matches);

export const MINDER_BEWEGING = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

export function schud(lijst) {
  const a = lijst.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Timers en animatieframes die in weg() allemaal opgeruimd worden.
export function maakTimers() {
  const tijden = new Set();
  const frames = new Set();
  let uit = false;
  const t = {
    uit(fn, ms) {
      if (uit) return 0;
      const id = setTimeout(() => { tijden.delete(id); fn(); }, ms);
      tijden.add(id);
      return id;
    },
    wacht(ms) { return new Promise(res => t.uit(res, ms)); },
    frame(fn) {
      if (uit) return 0;
      const id = requestAnimationFrame(tijd => { frames.delete(id); fn(tijd); });
      frames.add(id);
      return id;
    },
    wis() {
      uit = true;
      tijden.forEach(clearTimeout); tijden.clear();
      frames.forEach(cancelAnimationFrame); frames.clear();
    },
  };
  return t;
}

const LUISTER_SVG = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18h8l10-8v28l-10-8H8z" fill="currentColor"/><path d="M32 17c3 3 3 11 0 14M37 12c6 6 6 18 0 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';

export function maakHerhaalKnop(opKlik) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'ronde-knop herhaal';
  b.setAttribute('aria-label', 'nog een keer');
  b.innerHTML = LUISTER_SVG;
  b.addEventListener('click', opKlik);
  return b;
}

// Instructie: Pip zegt het in het Nederlands, daarna in de thuistaal.
export function maakInstructie(zinId) {
  let teller = 0;
  return {
    async speel() {
      const n = ++teller;
      try {
        await Promise.resolve(pip.zeg(zinId));
        const taal = staat.profiel && staat.profiel.taal;
        if (n !== teller || !taal) return;
        await spreek(taal, zinId);
      } catch (e) { /* geluid mislukt: niet erg */ }
    },
    stop() { teller++; },
  };
}

// Ronde klaar: feest, sticker, teller omhoog. Geeft true als het scherm nog actief is.
export async function rondeKlaar(timers, levend, laatsteGeluid) {
  if (laatsteGeluid) await Promise.race([Promise.resolve(laatsteGeluid).catch(() => {}), timers.wacht(1800)]);
  await timers.wacht(250);
  if (!levend()) return false;
  pip.feest();
  confetti();
  pip.zeg('pip-knap');
  await geefSticker();
  if (!levend()) return false;
  if (staat.profiel) { staat.profiel.rondes = (staat.profiel.rondes || 0) + 1; bewaar(); }
  return true;
}
