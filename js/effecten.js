// Geluidseffecten (WebAudio-synthese) en confetti.
import { volume } from './geluid.js';

let ctx = null;
function context() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch (e) { return null; }
}

// Een toon met zachte aanslag en uitsterven.
function toon(c, uit, { f, f2, t = 0, d = 0.25, type = 'sine', v = 0.35 }) {
  const o = c.createOscillator();
  const g = c.createGain();
  const start = c.currentTime + t;
  o.type = type;
  o.frequency.setValueAtTime(f, start);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, start + d);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(v, start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, start + d);
  o.connect(g); g.connect(uit);
  o.start(start); o.stop(start + d + 0.05);
}

function ruis(c, uit, { t = 0, d = 0.4, van = 400, naar = 3000, v = 0.25 }) {
  const n = Math.floor(c.sampleRate * d);
  const buf = c.createBuffer(1, n, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
  const bron = c.createBufferSource(); bron.buffer = buf;
  const filter = c.createBiquadFilter(); filter.type = 'bandpass'; filter.Q.value = 1.2;
  const start = c.currentTime + t;
  filter.frequency.setValueAtTime(van, start);
  filter.frequency.exponentialRampToValueAtTime(naar, start + d);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(v, start + d * 0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, start + d);
  bron.connect(filter); filter.connect(g); g.connect(uit);
  bron.start(start);
}

const NOTEN = {
  ting(c, u) { toon(c, u, { f: 988, d: 0.18, v: 0.3 }); toon(c, u, { f: 1319, t: 0.11, d: 0.45, v: 0.3 }); toon(c, u, { f: 2638, t: 0.11, d: 0.3, v: 0.05 }); },
  boing(c, u) { toon(c, u, { f: 300, f2: 170, d: 0.32, type: 'triangle', v: 0.3 }); toon(c, u, { f: 230, f2: 300, t: 0.12, d: 0.2, type: 'sine', v: 0.12 }); },
  plop(c, u) { toon(c, u, { f: 520, f2: 180, d: 0.13, v: 0.4 }); },
  feest(c, u) {
    [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => toon(c, u, { f, t: i * 0.08, d: 0.35, type: 'triangle', v: 0.28 }));
    toon(c, u, { f: 1047, t: 0.55, d: 0.7, v: 0.2 }); toon(c, u, { f: 1319, t: 0.55, d: 0.7, v: 0.2 }); toon(c, u, { f: 1568, t: 0.55, d: 0.7, v: 0.2 });
    ruis(c, u, { t: 0.5, d: 0.5, van: 3000, naar: 9000, v: 0.08 });
  },
  whoosh(c, u) { ruis(c, u, { d: 0.5, van: 300, naar: 4000, v: 0.3 }); },
};

export function effect(naam) {
  const vol = volume();
  const maak = NOTEN[naam];
  if (!maak || vol === 0) return;
  const c = context();
  if (!c) return;
  try {
    const master = c.createGain();
    master.gain.value = vol * 0.8;
    master.connect(c.destination);
    maak(c, master);
  } catch (e) { /* geluid is bijzaak */ }
}

/* ---------------- confetti ---------------- */
const KLEUREN = ['#ff6b6b', '#ffd23f', '#5bd07a', '#4aa8ff', '#ff7eb6', '#a78bfa', '#ff9f43'];

function ster(g, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  g.closePath(); g.fill();
}

export function confetti() {
  const stil = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas');
  cv.className = 'confetti-canvas';
  const W = window.innerWidth, H = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = W * dpr; cv.height = H * dpr;
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:200';
  document.body.append(cv);
  const g = cv.getContext('2d');
  g.scale(dpr, dpr);
  const duur = stil ? 1200 : 2200;
  const n = stil ? 14 : 150;
  const delen = [];
  for (let i = 0; i < n; i++) {
    const links = i % 2 === 0;
    delen.push(stil ? {
      x: W * (0.15 + Math.random() * 0.7), y: H * (0.2 + Math.random() * 0.5), vx: 0, vy: 0,
      r: 10 + Math.random() * 14, rot: 0, vr: 0, kleur: KLEUREN[i % 7], vorm: 'ster', w: 0,
    } : {
      x: links ? W * 0.1 : W * 0.9, y: H * 0.85,
      vx: (links ? 1 : -1) * (3 + Math.random() * 8), vy: -(11 + Math.random() * 13),
      r: 6 + Math.random() * 9, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
      kleur: KLEUREN[i % 7], vorm: i % 5 === 0 ? 'ster' : i % 3 === 0 ? 'rond' : 'vlak', w: Math.random() * 6,
    });
  }
  const t0 = performance.now();
  let vorige = t0;
  function stap(nu) {
    const t = nu - t0;
    const dt = Math.min(2, (nu - vorige) / 16.7); vorige = nu;
    g.clearRect(0, 0, W, H);
    const alpha = stil ? Math.sin(Math.min(1, t / duur) * Math.PI) : Math.min(1, (duur - t) / 500);
    g.globalAlpha = Math.max(0, alpha);
    for (const d of delen) {
      if (!stil) {
        d.vy += 0.34 * dt; d.vx *= 0.995; d.vy *= 0.992;
        d.x += d.vx * dt + Math.sin((d.w += 0.08 * dt)) * 0.8; d.y += d.vy * dt; d.rot += d.vr * dt;
      }
      g.save(); g.translate(d.x, d.y); g.rotate(d.rot); g.fillStyle = d.kleur;
      if (d.vorm === 'ster') ster(g, d.r);
      else if (d.vorm === 'rond') { g.beginPath(); g.arc(0, 0, d.r * 0.5, 0, 7); g.fill(); }
      else g.fillRect(-d.r * 0.5, -d.r * 0.3 * Math.abs(Math.cos(d.w)) - 1, d.r, d.r * 0.6 * Math.abs(Math.cos(d.w)) + 2);
      g.restore();
    }
    if (t < duur) requestAnimationFrame(stap); else cv.remove();
  }
  requestAnimationFrame(stap);
}
