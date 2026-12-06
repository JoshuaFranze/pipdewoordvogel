// Pip de Woordvogel: eigen getekend vogeltje (inline SVG) met animaties.
import { spreek } from './geluid.js';
import { ZINNEN } from './woorden.js';
import { staat } from './staat.js';

export const SPULLETJES = ['hoedje', 'zonnebril', 'strik', 'kroon', 'sjaal', 'cape'];

/* ---- accessoires: [markup, viewBox voor het icoontje] ---- */
const SP = {
  cape: ['<path d="M50 96Q14 150 24 196Q100 214 176 196Q186 150 150 96Z" fill="#e8445e" stroke="#b92a44" stroke-width="3" stroke-linejoin="round"/><path d="M62 130Q100 150 138 130L150 196Q100 206 50 196Z" fill="#ff7a8c" opacity=".55"/><circle cx="62" cy="128" r="8" fill="#ffd23f" stroke="#e0a000" stroke-width="3"/><circle cx="138" cy="128" r="8" fill="#ffd23f" stroke="#e0a000" stroke-width="3"/>', '10 90 180 130'],
  sjaal: ['<path d="M138 150L158 156L164 198L140 200Z" fill="#3fb8c4" stroke="#1f8e9c" stroke-width="3" stroke-linejoin="round"/><path d="M142 168L161 173M141 184L162 189" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M44 132Q100 168 156 132L152 156Q100 190 48 156Z" fill="#3fb8c4" stroke="#1f8e9c" stroke-width="3" stroke-linejoin="round"/><path d="M66 150L64 168M92 160L92 178M118 160L120 178M140 150L142 166" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>', '30 120 150 90'],
  zonnebril: ['<path d="M56 94Q40 90 28 98M144 94Q160 90 172 98" stroke="#2b2b45" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M96 96Q100 90 104 96" stroke="#2b2b45" stroke-width="5" stroke-linecap="round" fill="none"/><rect x="54" y="80" width="46" height="34" rx="16" fill="#2b2b45" stroke="#ff7eb6" stroke-width="4"/><rect x="100" y="80" width="46" height="34" rx="16" fill="#2b2b45" stroke="#ff7eb6" stroke-width="4"/><path d="M62 90l12-3M108 90l12-3" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>', '20 70 160 60'],
  strik: ['<g transform="rotate(-22 66 62)"><path d="M66 62L40 44Q34 62 40 80Z" fill="#ff5fa2" stroke="#d63a82" stroke-width="3" stroke-linejoin="round"/><path d="M66 62L92 44Q98 62 92 80Z" fill="#ff5fa2" stroke="#d63a82" stroke-width="3" stroke-linejoin="round"/><circle cx="48" cy="62" r="3.5" fill="#fff"/><circle cx="84" cy="62" r="3.5" fill="#fff"/><circle cx="66" cy="62" r="9" fill="#ff8cc2" stroke="#d63a82" stroke-width="3"/></g>', '28 30 80 60'],
  kroon: ['<path d="M70 64L68 32L86 48L100 22L114 48L132 32L130 64Z" fill="#ffd23f" stroke="#e0a000" stroke-width="3.5" stroke-linejoin="round"/><rect x="68" y="58" width="62" height="10" rx="4" fill="#ffbf1f" stroke="#e0a000" stroke-width="3"/><circle cx="100" cy="46" r="5" fill="#ff5a6e"/><circle cx="82" cy="63" r="3" fill="#4aa8ff"/><circle cx="118" cy="63" r="3" fill="#5bd07a"/><circle cx="68" cy="30" r="4" fill="#ffe27a" stroke="#e0a000" stroke-width="2"/><circle cx="132" cy="30" r="4" fill="#ffe27a" stroke="#e0a000" stroke-width="2"/><circle cx="100" cy="21" r="4.5" fill="#ffe27a" stroke="#e0a000" stroke-width="2"/>', '56 10 88 66'],
  hoedje: ['<g transform="rotate(16 106 60)"><path d="M106 6L132 64Q106 72 80 64Z" fill="#ff7eb6" stroke="#d63a82" stroke-width="3" stroke-linejoin="round"/><path d="M96 30L118 36M90 46L124 53" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/><circle cx="104" cy="52" r="3.5" fill="#ffd23f"/><circle cx="118" cy="26" r="3" fill="#4aa8ff"/><circle cx="106" cy="6" r="8" fill="#ffd23f" stroke="#e0a000" stroke-width="3"/></g>', '60 -4 100 80'],
};

export function spulletjeIcoon(naam) {
  const s = SP[naam];
  if (!s) return '';
  return `<svg viewBox="${s[1]}" aria-hidden="true">${s[0]}</svg>`;
}

const ZIJ = '<g transform="translate(14 18) scale(.84)"><path d="M60 108C28 112 14 142 30 168C52 168 68 150 74 128Z" fill="#35c4c9" stroke="#1d9aa3" stroke-width="3.5" stroke-linejoin="round"/><path d="M32 150Q46 146 58 136M40 162Q54 158 66 146" stroke="#8eeef0" stroke-width="4" stroke-linecap="round" fill="none"/></g>';

const SVG = `
<svg viewBox="0 -10 200 220" class="pip-svg" aria-hidden="true">
  <defs>
    <radialGradient id="pg-lijf" cx="45%" cy="30%" r="80%"><stop offset="0" stop-color="#ffe680"/><stop offset=".55" stop-color="#ffc83a"/><stop offset="1" stop-color="#ff9a2e"/></radialGradient>
    <radialGradient id="pg-buik" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#ffeaa0"/></radialGradient>
  </defs>
  <ellipse class="p-schaduw" cx="100" cy="190" rx="52" ry="8" fill="#2b3a55" opacity=".16"/>
  <g class="p-poten" fill="none" stroke="#ff7a2f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M84 160V180M84 180L72 186M84 180L84 189M84 180L96 186"/>
    <path d="M118 160V180M118 180L106 186M118 180L118 189M118 180L130 186"/>
  </g>
  <g class="p-wiebel"><g class="p-kantel"><g class="p-adem">
    <g class="sp sp-cape">${SP.cape[0]}</g>
    <g class="p-staart"><path d="M96 158L70 192Q82 196 96 186Z" fill="#35c4c9" stroke="#1d9aa3" stroke-width="3" stroke-linejoin="round"/><path d="M110 160L120 198Q132 192 128 176Z" fill="#35c4c9" stroke="#1d9aa3" stroke-width="3" stroke-linejoin="round"/></g>
    <g class="p-kuif" stroke="#1d9aa3" stroke-width="3" stroke-linejoin="round">
      <path class="k1" d="M100 56Q82 38 76 24Q94 28 102 52Z" fill="#35c4c9"/>
      <path class="k3" d="M100 56Q118 38 124 24Q106 28 98 52Z" fill="#35c4c9"/>
      <path class="k2" d="M100 58Q92 32 100 12Q110 32 100 58Z" fill="#4fdde0"/>
    </g>
    <ellipse class="p-lijf" cx="100" cy="108" rx="64" ry="60" fill="url(#pg-lijf)" stroke="#f08a1c" stroke-width="3.5"/>
    <ellipse cx="100" cy="132" rx="38" ry="28" fill="url(#pg-buik)" opacity=".95"/>
    <ellipse cx="72" cy="66" rx="20" ry="9" fill="#fff" opacity=".35" transform="rotate(-28 72 66)"/>
    <circle cx="62" cy="120" r="10" fill="#ff7b8f" opacity=".55"/><circle cx="138" cy="120" r="10" fill="#ff7b8f" opacity=".55"/>
    <g class="p-vleugel-l"><g class="vleugel">${ZIJ}</g></g>
    <g class="p-spiegel" transform="translate(200 0) scale(-1 1)"><g class="p-vleugel-r"><g class="vleugel">${ZIJ}</g></g></g>
    <g class="p-gezicht">
      <g class="p-oog p-oog-l"><circle cx="76" cy="96" r="21" fill="#fff" stroke="#e8861a" stroke-width="3"/>
        <g class="p-pupil"><circle cx="76" cy="98" r="14" fill="#3a2a55"/><circle cx="70" cy="91" r="5.5" fill="#fff"/><circle cx="82" cy="104" r="2.6" fill="#fff"/></g>
        <ellipse class="p-ooglid" cx="76" cy="96" rx="22" ry="22" fill="#ffc83a" stroke="#f08a1c" stroke-width="3"/></g>
      <g class="p-oog p-oog-r"><circle cx="124" cy="96" r="21" fill="#fff" stroke="#e8861a" stroke-width="3"/>
        <g class="p-pupil"><circle cx="124" cy="98" r="14" fill="#3a2a55"/><circle cx="118" cy="91" r="5.5" fill="#fff"/><circle cx="130" cy="104" r="2.6" fill="#fff"/></g>
        <ellipse class="p-ooglid" cx="124" cy="96" rx="22" ry="22" fill="#ffc83a" stroke="#f08a1c" stroke-width="3"/></g>
      <path class="p-snavel-onder" d="M89 122Q100 127 111 122Q109 135 100 136Q91 135 89 122Z" fill="#ff6a2a" stroke="#d94f12" stroke-width="3" stroke-linejoin="round"/>
      <path class="p-snavel-boven" d="M84 114Q100 98 116 114Q110 126 100 127Q90 126 84 114Z" fill="#ff8a3d" stroke="#d94f12" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="94" cy="111" rx="4" ry="2.5" fill="#ffc08a" opacity=".8"/>
    </g>
    <g class="sp sp-sjaal">${SP.sjaal[0]}</g>
    <g class="sp sp-zonnebril">${SP.zonnebril[0]}</g>
    <g class="sp sp-strik">${SP.strik[0]}</g>
    <g class="sp sp-hoedje">${SP.hoedje[0]}</g>
    <g class="sp sp-kroon">${SP.kroon[0]}</g>
  </g></g></g>
  <g class="p-vraag" opacity="0"><text x="146" y="40" font-size="52" font-weight="700" fill="#7c5fd6" stroke="#fff" stroke-width="6" paint-order="stroke" font-family="Andika, sans-serif">?</text></g>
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

function klap(aantal = 4, hoek_ = -38, duur = 170) {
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
  const x = (dx / n) * 5, y = (dy / n) * 4;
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
    const sloep = klap(12, -50, 130);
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
    return bezig(Promise.all([klaar(heup), klaar(stap), klaar(draai), klap(7, -42, 200)]));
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
