// Eenvoudige schermwisselaar.
const schermen = {};
let huidig = null;

export function registreer(naam, def) { schermen[naam] = def; }

export function toon(naam, opties) {
  const def = schermen[naam];
  const container = document.getElementById('scherm');
  if (!def || !container) { console.warn('Onbekend scherm:', naam); return; }
  if (huidig && schermen[huidig] && schermen[huidig].weg) {
    try { schermen[huidig].weg(); } catch (e) { console.error(e); }
  }
  container.replaceChildren();
  huidig = naam;
  document.body.dataset.scherm = naam;
  container.dataset.scherm = naam;
  def.toon(container, opties);
}

export function huidigScherm() { return huidig; }
