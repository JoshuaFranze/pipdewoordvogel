// Pip de Woordvogel: eigen getekend vogeltje (inline SVG) met animaties.
import { spreek } from './geluid.js';
import { ZINNEN } from './woorden.js';
import { staat } from './staat.js';

export const SPULLETJES = ['hoedje', 'zonnebril', 'strik', 'kroon', 'sjaal', 'cape'];

/* ---- accessoires: [markup, viewBox voor het icoontje] ---- */
const SP = {
  cape: ['<path d="M46 90Q4 140 10 184Q100 198 190 184Q196 140 154 90Z" fill="#e8445e" stroke="#b92a44" stroke-width="3" stroke-linejoin="round"/><path d="M58 128Q100 148 142 128L156 182Q100 192 44 182Z" fill="#ff7a8c" opacity=".55"/>', '2 84 196 118'],
  sjaal: ['<path d="M134 148L158 156L162 190L138 192Z" fill="#3fb8c4" stroke="#1f8e9c" stroke-width="3" stroke-linejoin="round"/><path d="M141 166L160 172M140 180L161 186" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M40 122Q100 166 160 122L156 150Q100 190 44 150Z" fill="#3fb8c4" stroke="#1f8e9c" stroke-width="3" stroke-linejoin="round"/><path d="M62 140L60 158M88 152L88 170M114 152L116 170M140 140L142 158" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>', '30 116 140 80'],
  zonnebril: ['<path d="M52 88Q42 84 34 90M148 88Q158 84 166 90" stroke="#2b2b45" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M96 88Q100 83 104 88" stroke="#2b2b45" stroke-width="5" stroke-linecap="round" fill="none"/><rect x="51" y="73" width="48" height="36" rx="17" fill="#2b2b45" stroke="#ff7eb6" stroke-width="4"/><rect x="101" y="73" width="48" height="36" rx="17" fill="#2b2b45" stroke="#ff7eb6" stroke-width="4"/><path d="M59 84l12-3M109 84l12-3" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>', '28 66 144 50'],
  strik: ['<path d="M100 138L70 123Q63 138 70 153Z" fill="#ff5fa2" stroke="#d63a82" stroke-width="3" stroke-linejoin="round"/><path d="M100 138L130 123Q137 138 130 153Z" fill="#ff5fa2" stroke="#d63a82" stroke-width="3" stroke-linejoin="round"/><circle cx="78" cy="138" r="3.5" fill="#fff"/><circle cx="122" cy="138" r="3.5" fill="#fff"/><circle cx="100" cy="138" r="9" fill="#ff8cc2" stroke="#d63a82" stroke-width="3"/>', '56 116 88 44'],
  kroon: ['<g transform="translate(0 -4)"><path d="M70 64L68 32L86 48L100 22L114 48L132 32L130 64Z" fill="#ffd23f" stroke="#e0a000" stroke-width="3.5" stroke-linejoin="round"/><rect x="68" y="58" width="62" height="10" rx="4" fill="#ffbf1f" stroke="#e0a000" stroke-width="3"/><circle cx="100" cy="46" r="5" fill="#ff5a6e"/><circle cx="82" cy="63" r="3" fill="#4aa8ff"/><circle cx="118" cy="63" r="3" fill="#5bd07a"/><circle cx="68" cy="30" r="4" fill="#ffe27a" stroke="#e0a000" stroke-width="2"/><circle cx="132" cy="30" r="4" fill="#ffe27a" stroke="#e0a000" stroke-width="2"/><circle cx="100" cy="21" r="4.5" fill="#ffe27a" stroke="#e0a000" stroke-width="2"/></g>', '56 6 88 66'],
  hoedje: ['<g transform="rotate(14 106 60)"><path d="M106 4L132 62Q106 70 80 62Z" fill="#ff7eb6" stroke="#d63a82" stroke-width="3" stroke-linejoin="round"/><path d="M96 28L118 34M90 44L124 51" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/><circle cx="104" cy="50" r="3.5" fill="#ffd23f"/><circle cx="118" cy="24" r="3" fill="#4aa8ff"/><circle cx="106" cy="4" r="8" fill="#ffd23f" stroke="#e0a000" stroke-width="3"/></g>', '60 -8 100 80'],
};

export function spulletjeIcoon(naam) {
  const s = SP[naam];
  if (!s) return '';
  return `<svg viewBox="${s[1]}" aria-hidden="true">${s[0]}</svg>`;
}

const ZIJ = '<path d="M47 96C35 98 24 113 27 129C30 143 44 145 50 134C55 122 55 108 47 96Z" fill="#e8601c" stroke="#d24f14" stroke-width="2.5" stroke-linejoin="round"/><path d="M37 111Q34 122 38 132" stroke="#f58a45" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".8"/>';

const OOG = (x, g) => `<g class="p-oog ${g}"><ellipse cx="${x}" cy="90" rx="20" ry="17.5" fill="#fff"/>
        <g class="p-pupil"><circle cx="${x + 5}" cy="93" r="9" fill="#2a2347"/><circle cx="${x + 2}" cy="89.5" r="3.4" fill="#fff"/><circle cx="${x + 8}" cy="97" r="1.6" fill="#fff"/></g>
        <ellipse class="p-ooglid" cx="${x}" cy="90" rx="21.5" ry="19" fill="#ff7c32"/></g>`;

const SVG = `
<svg viewBox="0 -10 200 220" class="pip-svg" aria-hidden="true">
  <defs>
    <radialGradient id="pg-lijf" cx="42%" cy="32%" r="78%"><stop offset="0" stop-color="#ff8d45"/><stop offset=".6" stop-color="#ff7a2f"/><stop offset="1" stop-color="#ee6420"/></radialGradient>
    <radialGradient id="pg-buik" cx="50%" cy="38%" r="68%"><stop offset="0" stop-color="#ffe3cc"/><stop offset="1" stop-color="#ffd0ae"/></radialGradient>
  </defs>
  <ellipse class="p-schaduw" cx="100" cy="193" rx="56" ry="8" fill="#1d2a44" opacity=".2"/>
  <g class="p-wiebel"><g class="p-kantel"><g class="p-adem">
    <g class="sp sp-cape">${SP.cape[0]}</g>
    <g class="p-poten" fill="none" stroke="#f0661f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M86 168V183M86 183L76 190M86 183V191M86 183L96 190"/>
      <path d="M114 168V183M114 183L104 190M114 183V191M114 183L124 190"/>
    </g>
    <g class="p-kuif" fill="none" stroke="#e8601c" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">
      <path class="k1" d="M97 50C95 36 97 26 90 21C84 18 79 24 84 28"/>
      <path class="k2" d="M103 50C105 36 103 26 110 21C116 18 121 24 116 28"/>
    </g>
    <circle class="p-lijf" cx="100" cy="108" r="66" fill="url(#pg-lijf)" stroke="#e8631d" stroke-width="2.5"/>
    <ellipse cx="100" cy="137" rx="45" ry="35" fill="url(#pg-buik)"/>
    <ellipse cx="68" cy="62" rx="18" ry="8" fill="#fff" opacity=".22" transform="rotate(-30 68 62)"/>
    <circle cx="58" cy="116" r="10" fill="#ff8fa6" opacity=".8"/><circle cx="142" cy="116" r="10" fill="#ff8fa6" opacity=".8"/>
    <g class="p-vleugel-l"><g class="vleugel">${ZIJ}</g></g>
    <g class="p-spiegel" transform="translate(200 0) scale(-1 1)"><g class="p-vleugel-r"><g class="vleugel">${ZIJ}</g></g></g>
    <g class="p-gezicht">
      ${OOG(72, 'p-oog-l')}
      ${OOG(128, 'p-oog-r')}
      <path class="p-snavel-onder" d="M93 113H107L100 126Z" fill="#ff8a2e" stroke="#e8761a" stroke-width="2" stroke-linejoin="round"/>
      <path class="p-snavel-boven" d="M90 108H110L100 123Z" fill="#ffb52e" stroke="#ee9318" stroke-width="2.2" stroke-linejoin="round"/>
    </g>
    <g class="sp sp-sjaal">${SP.sjaal[0]}</g>
    <g class="sp sp-zonnebril">${SP.zonnebril[0]}</g>
    <g class="sp sp-strik">${SP.strik[0]}</g>
    <g class="sp sp-hoedje">${SP.hoedje[0]}</g>
    <g class="sp sp-kroon">${SP.kroon[0]}</g>
  </g></g></g>
  <g class="p-vraag" opacity="0"><text x="142" y="34" font-size="52" font-weight="700" fill="#7c5fd6" stroke="#fff" stroke-width="6" paint-order="stroke" font-family="Andika, sans-serif">?</text></g>
</svg>`;

/* ---------------- toestand ---------------- */
let hoek = null, svg = null, wolk = null, wijsEl = null;
let actieveSpreker = 0, wolkTimer = null, wijsTimer = null, stilTimer = null, bezigAnim = null;
let laatstProfiel = undefined;
const stil = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const q = s => svg && svg.querySelector(s);
const wacht = ms => new Promise(r => setTimeout(r, ms));

function anim(el, frames, opts) {
  if (!el || !el.animate) return null;
  try { return el.animate(frames, Object.assign({ fill: 'none', easing: 'ease-in-out' }, opts)); } catch (e) { return null; }
}
const klaar = a => (a ? a.finished.catch(() => {}) : Promise.resolve());

function klap(aantal = 4, hoek_ = 38, duur = 170) {
  if (stil()) return Promise.resolve();
  const fr = [{ transform: 'rotate(0)' }, { transform: `rotate(${hoek_}deg)` }, { transform: 'rotate(0)' }];
  const a = [anim(q('.p-vleugel-l .vleugel'), fr, { duration: duur, iterations: aantal }), anim(q('.p-vleugel-r .vleugel'), fr, { duration: duur, iterations: aantal })];
  return Promise.all(a.map(klaar));
}

function knipper() {
  const lid = svg && svg.querySelectorAll('.p-ooglid');
  if (lid) lid.forEach(l => anim(l, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], { duration: 220, easing: 'ease-in-out' }));
}
function knipperLus() {
  setTimeout(() => { if (svg && svg.isConnected) { knipper(); if (Math.random() < 0.2) setTimeout(knipper, 330); knipperLus(); } }, 1800 + Math.random() * 3600);
}
function kantelLus() {
  setTimeout(() => {
    if (!svg || !svg.isConnected) return;
    if (!bezigAnim && !stil()) {
      const r = (Math.random() < 0.5 ? -1 : 1) * (7 + Math.random() * 4);
      anim(q('.p-kantel'), [{ transform: 'rotate(0)' }, { transform: `rotate(${r}deg)`, offset: 0.25 }, { transform: `rotate(${r}deg)`, offset: 0.75 }, { transform: 'rotate(0)' }], { duration: 2200 });
    }
    kantelLus();
  }, 7000 + Math.random() * 5000);
}

function kijkNaar(dx, dy) {
  const n = Math.hypot(dx, dy) || 1;
  const x = (dx / n) * 4, y = (dy / n) * 3;
  svg.querySelectorAll('.p-pupil').forEach(p => { p.style.transform = `translate(${x}px, ${y}px)`; });
}
function kijkRecht() { svg.querySelectorAll('.p-pupil').forEach(p => { p.style.transform = ''; }); }

function bezig(p) { // zorgt dat er maar één grote animatie tegelijk loopt
  bezigAnim = p;
  p.finally(() => { if (bezigAnim === p) bezigAnim = null; });
  return p;
}

/* ---------------- tekstwolkje ---------------- */
function toonWolk(tekst) {
  clearTimeout(wolkTimer);
  wolk.textContent = tekst;
  wolk.classList.add('zichtbaar');
}
function verbergWolk() { wolk.classList.remove('zichtbaar'); }

function praatAnim() {
  const onder = q('.p-snavel-onder');
  if (!onder || !onder.animate) return () => {};
  const a = anim(onder, [{ transform: 'translateY(0)' }, { transform: 'translateY(6px)' }, { transform: 'translateY(0)' }], { duration: 260, iterations: Infinity, easing: 'ease-in-out' });
  const b = anim(q('.p-snavel-boven'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-2px)' }, { transform: 'translateY(0)' }], { duration: 260, iterations: Infinity });
  return () => { a && a.cancel(); b && b.cancel(); };
}

/* ---------------- inactiviteit + hint ---------------- */
const SPEELSCHERMEN = ['verbinden', 'sorteren'];
function plan() {
  clearTimeout(stilTimer);
  stilTimer = setTimeout(() => {
    if (SPEELSCHERMEN.includes(document.body.dataset.scherm)) {
      const kaarten = [...document.querySelectorAll('#scherm .kaart:not(.klaar)')].filter(k => k.getClientRects().length);
      if (kaarten.length) pip.wijsNaar(kaarten[Math.floor(Math.random() * kaarten.length)]);
    }
    plan();
  }, 12000);
}

function wisWijs() {
  clearTimeout(wijsTimer);
  if (wijsEl) { wijsEl.remove(); wijsEl = null; }
  if (svg) { kijkRecht(); svg.classList.remove('wijst-l', 'wijst-r'); }
}

/* ---------------- spulletjes ---------------- */
function profielSpulletjes() { return (staat.profiel && staat.profiel.spulletjes) || []; }
function synchroniseer() {
  const id = staat.profiel ? staat.profiel.id : null;
  if (id !== laatstProfiel) { laatstProfiel = id; pip.zetSpulletjes(profielSpulletjes()); }
}

/* ---------------- publieke API ---------------- */
export const pip = {
  maak(hoekEl) {
    hoek = hoekEl;
    hoek.innerHTML = SVG;
    svg = hoek.querySelector('svg');
    wolk = document.createElement('div');
    wolk.className = 'pip-wolk';
    wolk.setAttribute('aria-live', 'polite');
    hoek.append(wolk);
    hoek.addEventListener('pointerdown', e => { e.preventDefault(); pip.dans(); });
    document.addEventListener('pointerdown', () => { plan(); if (wijsEl) wisWijs(); }, true);
    new MutationObserver(synchroniseer).observe(document.body, { attributes: true, attributeFilter: ['data-scherm'] });
    pip.zetSpulletjes(profielSpulletjes());
    laatstProfiel = staat.profiel ? staat.profiel.id : null;
    knipperLus(); kantelLus(); plan();
  },

  zeg(zinId) {
    const zin = ZINNEN.find(z => z.id === zinId);
    const ik = ++actieveSpreker;
    if (!svg) return spreek('nl', zinId);
    toonWolk(zin ? zin.nl : '');
    const stopPraat = praatAnim();
    const sluit = () => { stopPraat(); if (ik === actieveSpreker) wolkTimer = setTimeout(verbergWolk, 700); };
    return Promise.all([spreek('nl', zinId).catch(() => {}), wacht(1600)]).then(sluit, sluit);
  },

  blij() {
    if (!svg) return Promise.resolve();
    plan();
    if (stil()) return klaar(anim(svg, [{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 400 }));
    const hup = anim(svg, [
      { transform: 'translateY(0) scale(1,1)' }, { transform: 'translateY(0) scale(1.08,.9)', offset: .15 },
      { transform: 'translateY(-34px) scale(.95,1.08)', offset: .5 }, { transform: 'translateY(0) scale(1.08,.92)', offset: .85 }, { transform: 'translateY(0) scale(1,1)' }], { duration: 650 });
    return bezig(Promise.all([klaar(hup), klap(4)]));
  },

  denk() {
    if (!svg) return Promise.resolve();
    plan();
    const vraag = q('.p-vraag');
    anim(vraag, [{ opacity: 0, transform: 'translateY(8px) scale(.6)' }, { opacity: 1, transform: 'translateY(0) scale(1)', offset: .2 }, { opacity: 1, transform: 'translateY(-4px) scale(1)', offset: .8 }, { opacity: 0 }], { duration: 1800, fill: 'none' });
    if (vraag) vraag.style.opacity = '';
    if (stil()) return wacht(900);
    const kantel = anim(q('.p-kantel'), [{ transform: 'rotate(0)' }, { transform: 'rotate(-13deg)', offset: .2 }, { transform: 'rotate(-13deg)', offset: .85 }, { transform: 'rotate(0)' }], { duration: 1800 });
    const hmm = anim(q('.p-vleugel-r .vleugel'), [{ transform: 'rotate(0)' }, { transform: 'rotate(-55deg)', offset: .25 }, { transform: 'rotate(-45deg)', offset: .5 }, { transform: 'rotate(-55deg)', offset: .75 }, { transform: 'rotate(0)' }], { duration: 1800 });
    kijkNaar(-1, -1);
    return bezig(Promise.all([klaar(kantel), klaar(hmm)]).then(kijkRecht));
  },

  async feest() {
    if (!svg) return;
    plan();
    if (stil()) { await pip.blij(); return; }
    const duur = 2300;
    const vlucht = anim(svg, [
      { transform: 'translate(0,0) scale(1,1)' }, { transform: 'translate(0,0) scale(1.1,.88)', offset: .08 },
      { transform: 'translate(-60px,-230px) scale(.95,1.1)', offset: .32 }, { transform: 'translate(-110px,-290px) scale(1)', offset: .5 },
      { transform: 'translate(-40px,-230px)', offset: .7 }, { transform: 'translate(0,0) scale(1.12,.88)', offset: .93 }, { transform: 'translate(0,0) scale(1,1)' }], { duration: duur, easing: 'cubic-bezier(.4,0,.4,1)' });
    const draai = anim(q('.p-kantel'), [{ transform: 'rotate(0)' }, { transform: 'rotate(0)', offset: .32 }, { transform: 'rotate(360deg)', offset: .68 }, { transform: 'rotate(360deg)' }], { duration: duur });
    const sloep = klap(12, 50, 130);
    svg.classList.add('vliegt');
    await Promise.all([klaar(vlucht), klaar(draai), sloep]);
    svg.classList.remove('vliegt');
    await pip.blij();
  },

  dans() {
    if (!svg) return Promise.resolve();
    plan();
    if (bezigAnim) return bezigAnim;
    if (stil()) return pip.blij();
    const heup = anim(q('.p-kantel'), [
      { transform: 'rotate(0)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(14deg)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(14deg)' }, { transform: 'rotate(0)' }], { duration: 1500 });
    const stap = anim(svg, [
      { transform: 'translate(0,0)' }, { transform: 'translate(-14px,-22px)', offset: .15 }, { transform: 'translate(0,0)', offset: .3 }, { transform: 'translate(14px,-22px)', offset: .45 },
      { transform: 'translate(0,0)', offset: .6 }, { transform: 'translate(-10px,-36px) scale(.96,1.06)', offset: .8 }, { transform: 'translate(0,0) scale(1.06,.94)', offset: .92 }, { transform: 'translate(0,0)' }], { duration: 1500 });
    const draai = anim(q('.p-kuif'), [{ transform: 'rotate(0)' }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(12deg)' }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(0)' }], { duration: 750, iterations: 2 });
    return bezig(Promise.all([klaar(heup), klaar(stap), klaar(draai), klap(7, 42, 200)]));
  },

  wijsNaar(el) {
    if (!svg || !el || !el.getBoundingClientRect) return;
    wisWijs();
    plan();
    const r = el.getBoundingClientRect();
    const p = svg.getBoundingClientRect();
    const dx = r.left + r.width / 2 - (p.left + p.width / 2);
    const dy = r.top + r.height / 2 - (p.top + p.height / 2);
    kijkNaar(dx, dy);
    svg.classList.add(dx < 0 ? 'wijst-l' : 'wijst-r');
    if (!stil()) {
      anim(q('.p-kantel'), [{ transform: 'rotate(0)' }, { transform: `rotate(${dx < 0 ? -12 : 12}deg)`, offset: .2 }, { transform: `rotate(${dx < 0 ? -12 : 12}deg)`, offset: .85 }, { transform: 'rotate(0)' }], { duration: 3200 });
      anim(q(dx < 0 ? '.p-vleugel-l .vleugel' : '.p-vleugel-r .vleugel'), [{ transform: 'rotate(0)' }, { transform: 'rotate(60deg)', offset: .2 }, { transform: 'rotate(60deg)', offset: .85 }, { transform: 'rotate(0)' }], { duration: 3200 });
    }
    wijsEl = document.createElement('div');
    wijsEl.style.cssText = 'position:fixed;inset:0;z-index:150;pointer-events:none';
    const pijl = document.createElement('div');
    pijl.className = 'pip-wijs';
    pijl.style.cssText = `left:${r.left + r.width / 2 - 40}px;top:${Math.max(70, r.top - 86)}px`;
    pijl.innerHTML = '<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M40 70L12 34H29V8H51V34H68Z" fill="#ffd23f" stroke="#e08a00" stroke-width="5" stroke-linejoin="round"/></svg><i></i><i></i><i></i>';
    const ring = document.createElement('div');
    ring.className = 'pip-wijs-ring';
    ring.style.cssText = `position:fixed;left:${r.left - 8}px;top:${r.top - 8}px;width:${r.width + 16}px;height:${r.height + 16}px`;
    wijsEl.append(ring, pijl);
    document.body.append(wijsEl);
    wijsTimer = setTimeout(wisWijs, 4500);
  },

  zetSpulletjes(lijst) {
    if (!svg) return;
    lijst = lijst || [];
    for (const naam of SPULLETJES) svg.classList.toggle('heeft-' + naam, lijst.includes(naam));
  },

  actief() { plan(); },
};
