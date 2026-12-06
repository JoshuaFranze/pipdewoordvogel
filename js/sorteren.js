// STUB (agent 1) - wordt vervangen door agent 2.
import { registreer } from './scherm.js';

registreer('sorteren', {
  toon(container) {
    const d = document.createElement('div');
    d.className = 'placeholder';
    d.textContent = 'sorteren';
    container.append(d);
  },
});
