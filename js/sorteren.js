// Spel 2: sorteren. Sleep het plaatje naar de goede mand.
import { registreer } from './scherm.js';
import { maakKaart } from './kaart.js';
import { CATEGORIEEN } from './woorden.js';
import { kiesWoorden, instellingen, registreerAntwoord, staat } from './staat.js';
import { spreek } from './geluid.js';
import { pip } from './pip.js';
import { effect } from './effecten.js';
import { MIN_SLEEP, MINDER_BEWEGING, KLEIN_SCHERM, schud, maakTimers, maakHerhaalKnop, maakInstructie, rondeKlaar } from './spelhulp.js';

const PER_MAND = 3;       // kaarten per mand op tablet
const PER_MAND_KLEIN = 2; // op een telefoon: 4 kaarten in totaal, past zonder scrollen
const MAND_SVG = `<svg class="mand-svg" viewBox="0 0 200 150" aria-hidden="true">
  <path class="mand-lijf" d="M22 44h156l-14 84q-3 14-17 14H53q-14 0-17-14z"/>
  <path class="mand-streep" d="M30 78h140M36 108h128M66 46l7 94M100 46v96M134 46l-7 94"/>
  <rect class="mand-rand" x="10" y="30" width="180" height="24" rx="12"/>
</svg>`;

let s = null;

function kiesCategorieen() {
  let lijst = instellingen().categorieen.filter(c => CATEGORIEEN.some(x => x.id === c));
  if (lijst.length < 2) lijst = lijst.concat(CATEGORIEEN.map(c => c.id).filter(c => !lijst.includes(c)));
  return schud(lijst).slice(0, 2);
}

function maakMand(cat) {
  const mand = document.createElement('div');
  mand.className = 'mand';
  mand.dataset.categorie = cat.id;
  mand.innerHTML = MAND_SVG;
  const inhoud = document.createElement('div');
  inhoud.className = 'mand-inhoud';
  const embleem = document.createElement('div');
  embleem.className = 'mand-embleem';
  const img = document.createElement('img');
  img.src = cat.plaatje; img.alt = ''; img.draggable = false;
  embleem.append(img);
  mand.append(inhoud, embleem);
  mand.addEventListener('click', async () => {
    if (!s || s.onderdruk) return;
    const eigen = s;
    pip.actief();
    eigen.instr.stop();
    mand.classList.remove('praat'); void mand.offsetWidth; mand.classList.add('praat');
    try {
      await spreek('nl', cat.id);
      const taal = staat.profiel && staat.profiel.taal;
      if (taal && s === eigen) await spreek(taal, cat.id);
    } catch (e) { /* geluid mislukt */ }
    mand.classList.remove('praat');
  });
  return mand;
}

/* ---------- slepen ---------- */
function vindMand(x, y) {
  for (const m of s.manden) {
    const r = m.getBoundingClientRect();
    if (x >= r.left - 20 && x <= r.right + 20 && y >= r.top - 20 && y <= r.bottom + 20) return m;
  }
  return null;
}
function markeer(mand) {
  for (const m of s.manden) m.classList.toggle('over', m === mand);
}
function zet(kaart, dx, dy, schaal = 1.06, draai = -2) {
  kaart.style.transform = `translate3d(${dx}px,${dy}px,0) scale(${schaal}) rotate(${draai}deg)`;
}

function pijlOmlaag(e) {
  if (!s || s.vergrendeld) return;
  pip.actief();
  s.instr.stop();
  if (s.sleep || e.target.closest('.luister')) return;
  const kaart = e.target.closest('.kaart');
  if (!kaart || kaart.classList.contains('klaar') || kaart.classList.contains('terug')) return;
  s.sleep = { kaart, id: e.pointerId, x0: e.clientX, y0: e.clientY, beweegt: false };
}
function pijlBeweeg(e) {
  const d = s && s.sleep;
  if (!d || e.pointerId !== d.id) return;
  if (!d.beweegt) {
    if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < MIN_SLEEP) return;
    d.beweegt = true;
    try { d.kaart.setPointerCapture(e.pointerId); } catch (x) { /* mag falen */ }
    d.kaart.classList.remove('praat');
    d.kaart.classList.add('sleept');
  }
  zet(d.kaart, e.clientX - d.x0, e.clientY - d.y0);
  markeer(vindMand(e.clientX, e.clientY));
}
function pijlOmhoog(e) {
  const d = s && s.sleep;
  if (!d || e.pointerId !== d.id) return;
  s.sleep = null;
  markeer(null);
  try { d.kaart.releasePointerCapture(e.pointerId); } catch (x) { /* ok */ }
  if (!d.beweegt) return; // tik: de click van kaart.js spreekt het woord uit
  const eigen = s;
  eigen.onderdruk = true;
  eigen.timers.uit(() => { eigen.onderdruk = false; }, 150);
  const kaart = d.kaart;
  const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
  const mand = e.type === 'pointerup' ? vindMand(e.clientX, e.clientY) : null;
  if (mand && mand.dataset.categorie === kaart.dataset.categorie) goed(kaart, mand, dx, dy);
  else terugVeren(kaart, mand, dx, dy);
}

function goed(kaart, mand, dx, dy) {
  const id = kaart.dataset.id;
  effect('ting');
  registreerAntwoord(id, true);
  pip.blij();
  const gesproken = spreek('nl', id);
  kaart.classList.remove('sleept');
  kaart.classList.add('klaar', 'valt');
  const kr = kaart.getBoundingClientRect(), mr = mand.getBoundingClientRect();
  const tx = dx + (mr.left + mr.width / 2) - (kr.left + kr.width / 2);
  const ty = dy + (mr.top + mr.height * 0.3) - (kr.top + kr.height / 2);
  kaart.style.transition = MINDER_BEWEGING() ? 'none' : 'transform .28s cubic-bezier(.5,0,.8,.6), opacity .28s';
  zet(kaart, tx, ty, 0.25, 0);
  kaart.style.opacity = '0.2';
  const eigen = s;
  s.geplaatst++;
  eigen.timers.uit(() => {
    kaart.style.visibility = 'hidden';
    effect('plop');
    const mini = document.createElement('img');
    mini.className = 'mini';
    mini.src = kaart.querySelector('.kaart-plaatje').src;
    mini.alt = ''; mini.draggable = false;
    mand.querySelector('.mand-inhoud').append(mini);
    mand.classList.remove('plop'); void mand.offsetWidth; mand.classList.add('plop');
  }, MINDER_BEWEGING() ? 0 : 280);
  if (s.geplaatst >= s.kaarten.length) { afloop(gesproken); return; }
  Promise.resolve(gesproken).then(() => {
    if (s === eigen && eigen.leeft && Math.random() < 0.35) pip.zeg(Math.random() < 0.5 ? 'pip-goedzo' : 'pip-super');
  }).catch(() => {});
}

function terugVeren(kaart, mand, dx, dy) {
  kaart.classList.remove('sleept');
  if (mand) {
    effect('boing');
    pip.denk();
    registreerAntwoord(kaart.dataset.id, false);
    mand.classList.remove('schudt'); void mand.offsetWidth; mand.classList.add('schudt');
    const eigen = s;
    s.timers.uit(() => mand.classList.remove('schudt'), 600);
    void eigen;
  }
  kaart.classList.add('terug');
  kaart.style.transition = MINDER_BEWEGING() ? 'none' : 'transform .45s cubic-bezier(.3,1.7,.5,1)';
  kaart.style.transform = 'translate3d(0,0,0)';
  s.timers.uit(() => {
    kaart.classList.remove('terug');
    kaart.style.transition = '';
    kaart.style.transform = '';
  }, MINDER_BEWEGING() ? 0 : 470);
  void dx; void dy;
}

function klik(e) {
  if (s && s.onderdruk) { e.stopPropagation(); e.preventDefault(); }
}

async function afloop(laatsteGeluid) {
  const eigen = s;
  eigen.vergrendeld = true;
  const ok = await rondeKlaar(eigen.timers, () => s === eigen && eigen.leeft, laatsteGeluid);
  if (ok) nieuweRonde(true);
}

/* ---------- ronde ---------- */
function nieuweRonde(animatie) {
  const cats = kiesCategorieen().map(id => CATEGORIEEN.find(c => c.id === id));
  const woorden = [];
  const perMand = KLEIN_SCHERM() ? PER_MAND_KLEIN : PER_MAND;
  for (const c of cats) {
    const lijst = kiesWoorden(perMand, { categorieen: [c.id] }).filter(w => w.categorie === c.id).slice(0, perMand);
    woorden.push(...lijst);
  }
  // elk woord moet bij een van de twee manden horen
  const gemengd = schud(woorden);

  s.container.replaceChildren();
  const veld = document.createElement('div');
  veld.className = 'spel so-veld' + (animatie ? ' nieuw' : '');
  const mandenRij = document.createElement('div');
  mandenRij.className = 'so-manden';
  s.manden = cats.map(maakMand);
  mandenRij.append(...s.manden);
  const kaartenRij = document.createElement('div');
  kaartenRij.className = 'so-kaarten';
  s.kaarten = gemengd.map(w => {
    const k = maakKaart(w);
    k.classList.add('compact', 'so-kaart');
    return k;
  });
  kaartenRij.append(...s.kaarten);
  const herhaal = maakHerhaalKnop(() => { pip.actief(); s.instr.speel(); });
  veld.append(herhaal, mandenRij, kaartenRij);
  s.container.append(veld);
  Object.assign(s, { veld, sleep: null, geplaatst: 0, vergrendeld: false, onderdruk: false });
  veld.addEventListener('pointerdown', pijlOmlaag);
  veld.addEventListener('click', klik, true);
  s.timers.uit(() => s.instr.speel(), animatie ? 500 : 300);
}

registreer('sorteren', {
  toon(container) {
    s = { container, leeft: true, timers: maakTimers(), instr: maakInstructie('pip-sorteer'), manden: [], kaarten: [] };
    window.addEventListener('pointermove', pijlBeweeg);
    window.addEventListener('pointerup', pijlOmhoog);
    window.addEventListener('pointercancel', pijlOmhoog);
    nieuweRonde(false);
  },
  weg() {
    if (!s) return;
    s.leeft = false;
    s.instr.stop();
    s.timers.wis();
    window.removeEventListener('pointermove', pijlBeweeg);
    window.removeEventListener('pointerup', pijlOmhoog);
    window.removeEventListener('pointercancel', pijlOmhoog);
    s = null;
  },
});
