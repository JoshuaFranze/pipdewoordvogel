// STUB (agent 1) - wordt vervangen door agent 2.
import { registreer } from './scherm.js';

registreer('verbinden', {
  toon(container) {
    const d = document.createElement('div');
    d.className = 'placeholder';
    d.textContent = 'verbinden';
    container.append(d);
  },
});
