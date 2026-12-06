// Geluid: speelt audio/<taal>/<id>.mp3, valt terug op speechSynthesis.
import { WOORDEN, CATEGORIEEN, ZINNEN, TALEN } from './woorden.js';

let vol = 1;
let ontgrendeld = false;
let stopHuidige = null;
const ontbreekt = new Set(); // 'taal/id' waarvan de mp3 niet bestaat
let wachtOpTik = null;        // geluid dat de iPad blokkeerde omdat er nog niet getikt was

const STIL_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAAACABAAZGF0YQAAAAA=';

export function ontgrendel() {
  if (ontgrendeld) return;
  ontgrendeld = true;
  // Wat geblokkeerd werd (bv. Pip's "Kies een dier") alsnog afspelen, met de mp3.
  // Kleine pauze: als de tik zelf al een geluid start (bv. op een dier tikken), gaat dat voor.
  if (wachtOpTik) setTimeout(() => { const w = wachtOpTik; wachtOpTik = null; if (w && !stopHuidige) spreek(w.taal, w.id); }, 450);
  try { const a = new Audio(STIL_WAV); a.volume = 0; a.play().catch(() => {}); } catch (e) { /* niets */ }
  try {
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      speechSynthesis.speak(u);
    }
  } catch (e) { /* niets */ }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) { const c = new AC(); c.resume && c.resume(); setTimeout(() => c.close && c.close(), 300); }
  } catch (e) { /* niets */ }
}

export function zetVolume(v) {
  vol = Math.max(0, Math.min(1, Number(v)));
  if (Number.isNaN(vol)) vol = 1;
}
export function volume() { return vol; }

function tekstVoor(taal, id) {
  if (id === 'hallo') return TALEN[taal] && TALEN[taal].hallo;
  const bron = WOORDEN.find(x => x.id === id) || CATEGORIEEN.find(x => x.id === id) || ZINNEN.find(x => x.id === id);
  return bron ? bron[taal] : null;
}

function kiesStem(bcp) {
  try {
    const stemmen = speechSynthesis.getVoices();
    const vol_ = bcp.toLowerCase();
    const taal = vol_.split('-')[0];
    return stemmen.find(v => v.lang.replace('_', '-').toLowerCase() === vol_)
      || stemmen.find(v => v.lang.toLowerCase().startsWith(taal)) || null;
  } catch (e) { return null; }
}

function spreekTekst(taal, tekst, klaar) {
  if (!tekst || !('speechSynthesis' in window) || vol === 0) { klaar(); return () => {}; }
  let uit = false;
  const eind = () => { if (!uit) { uit = true; clearTimeout(t); klaar(); } };
  const bcp = (TALEN[taal] && TALEN[taal].bcp) || 'nl-NL';
  const t = setTimeout(eind, 1500 + tekst.length * 130); // iOS stuurt soms nooit 'end'
  try {
    const u = new SpeechSynthesisUtterance(tekst);
    u.lang = bcp;
    const stem = kiesStem(bcp);
    if (stem) u.voice = stem;
    u.rate = 0.8;
    u.volume = vol;
    u.onend = eind;
    u.onerror = eind;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch (e) { eind(); }
  return () => { try { speechSynthesis.cancel(); } catch (e) { /* niets */ } eind(); };
}

function stop() {
  if (stopHuidige) { const s = stopHuidige; stopHuidige = null; s(); }
}

export function spreek(taal, id) {
  stop();
  wachtOpTik = null;
  return new Promise(resolve => {
    let klaar = false;
    let stopTekst = null;
    let audio = null;
    const sleutel = `${taal}/${id}`;
    const eind = () => { if (klaar) return; klaar = true; if (stopHuidige === mijnStop) stopHuidige = null; resolve(); };
    const mijnStop = () => {
      if (audio) { try { audio.pause(); } catch (e) { /* niets */ } }
      if (stopTekst) stopTekst();
      eind();
    };
    stopHuidige = mijnStop;

    let terugGevallen = false;
    const terug = () => {
      if (klaar || terugGevallen) return;
      terugGevallen = true;
      ontbreekt.add(sleutel);
      stopTekst = spreekTekst(taal, tekstVoor(taal, id), eind);
    };

    if (ontbreekt.has(sleutel)) { terug(); return; }
    try {
      audio = new Audio(`audio/${taal}/${id}.mp3`);
      audio.volume = vol;
      audio.addEventListener('ended', eind);
      audio.addEventListener('error', terug);
      const p = audio.play();
      if (p && p.catch) p.catch(fout => {
        // NotAllowedError = de iPad/browser blokkeert geluid tot de eerste tik.
        // Dan NIET naar de browserstem, maar onthouden en na de eerste tik afspelen.
        if (fout && fout.name === 'NotAllowedError') {
          wachtOpTik = { taal, id };
          ontgrendeld = false;
          eind();
          return;
        }
        terug();
      });
    } catch (e) { terug(); }
  });
}
