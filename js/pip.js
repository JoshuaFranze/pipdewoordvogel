// STUB (agent 1) - wordt vervangen door agent 3.
import { spreek } from './geluid.js';

let hoek = null;
export const pip = {
  maak(hoekEl) {
    hoek = hoekEl;
    hoek.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="55" r="38" fill="#ffd23f" stroke="#f5a623" stroke-width="5"/><circle cx="36" cy="48" r="9" fill="#fff"/><circle cx="64" cy="48" r="9" fill="#fff"/><circle cx="38" cy="50" r="4" fill="#222"/><circle cx="62" cy="50" r="4" fill="#222"/><path d="M44 62l6 8 6-8z" fill="#ff9f43"/></svg>';
  },
  zeg(zinId) { console.log('[pip.zeg]', zinId); return spreek('nl', zinId); },
  blij() { console.log('[pip.blij]'); },
  denk() { console.log('[pip.denk]'); },
  feest() { console.log('[pip.feest]'); },
  dans() { console.log('[pip.dans]'); },
  wijsNaar(el) { console.log('[pip.wijsNaar]', el); },
  zetSpulletjes(lijst) { console.log('[pip.zetSpulletjes]', lijst); },
  actief() {},
};
