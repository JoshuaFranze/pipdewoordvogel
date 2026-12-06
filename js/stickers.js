// STUB (agent 1) - wordt vervangen door agent 3.
import { registreer } from './scherm.js';

export async function geefSticker() { console.log('[geefSticker]'); }

export function toonOverzicht(el) {
  const p = document.createElement('p');
  p.textContent = '(overzicht voortgang volgt)';
  el.append(p);
}

registreer('stickerboek', {
  toon(container) {
    const d = document.createElement('div');
    d.className = 'placeholder';
    d.textContent = '📖';
    container.append(d);
  },
});
