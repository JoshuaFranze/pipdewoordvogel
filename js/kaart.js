// Woordkaarten, gedeeld door beide spellen.
import { TALEN, CATEGORIEEN } from './woorden.js';
import { spreek } from './geluid.js';
import { staat } from './staat.js';

const LUISTER_SVG = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18h8l10-8v28l-10-8H8z" fill="currentColor"/><path d="M32 17c3 3 3 11 0 14M37 12c6 6 6 18 0 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';

function maakLuisterknop(label) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'luister';
  b.setAttribute('aria-label', label || 'luister');
  b.innerHTML = LUISTER_SVG;
  return b;
}

async function praat(kaart, taal, id) {
  kaart.classList.remove('praat');
  void kaart.offsetWidth; // herstart animatie
  kaart.classList.add('praat');
  try { await spreek(taal, id); } finally { kaart.classList.remove('praat'); }
}

function categorieVan(woord) {
  return woord.categorie || (CATEGORIEEN.find(c => c.id === woord.id) || {}).id;
}

export function maakKaart(woord, { thuistaal = true } = {}) {
  const kaart = document.createElement('div');
  kaart.className = 'kaart';
  kaart.dataset.id = woord.id;
  if (categorieVan(woord)) kaart.dataset.categorie = categorieVan(woord);

  const img = document.createElement('img');
  img.className = 'kaart-plaatje';
  img.src = woord.plaatje;
  img.alt = '';
  img.draggable = false;
  kaart.append(img);

  const nl = document.createElement('div');
  nl.className = 'kaart-woord';
  nl.textContent = woord.nl;
  nl.lang = 'nl';
  kaart.append(nl);

  img.addEventListener('click', () => praat(kaart, 'nl', woord.id));
  nl.addEventListener('click', () => praat(kaart, 'nl', woord.id));

  const taal = staat.profiel && staat.profiel.taal;
  if (thuistaal && taal && woord[taal]) {
    const thuis = document.createElement('div');
    thuis.className = 'kaart-thuis';
    thuis.dir = (TALEN[taal] && TALEN[taal].dir) || 'ltr';
    thuis.lang = taal;
    const knop = maakLuisterknop();
    const tekst = document.createElement('span');
    tekst.className = 'kaart-thuis-tekst';
    tekst.textContent = woord[taal];
    thuis.append(knop, tekst);
    knop.addEventListener('click', () => praat(kaart, taal, woord.id));
    kaart.append(thuis);
  }
  return kaart;
}

// Plaatjekaart voor 'verbinden': groot plaatje (tik = Nederlands woord), eronder klein het
// woord in de thuistaal met eigen luisterknop. Geen Nederlands woord op de kaart.
export function maakPlaatjeKaart(woord) {
  const kaart = document.createElement('div');
  kaart.className = 'kaart plaatjekaart';
  kaart.dataset.id = woord.id;
  if (categorieVan(woord)) kaart.dataset.categorie = categorieVan(woord);

  const img = document.createElement('img');
  img.className = 'kaart-plaatje';
  img.src = woord.plaatje;
  img.alt = '';
  img.draggable = false;
  kaart.append(img);
  img.addEventListener('click', () => praat(kaart, 'nl', woord.id));

  const taal = staat.profiel && staat.profiel.taal;
  if (taal && woord[taal]) {
    const thuis = document.createElement('div');
    thuis.className = 'kaart-thuis';
    thuis.dir = (TALEN[taal] && TALEN[taal].dir) || 'ltr';
    thuis.lang = taal;
    const knop = maakLuisterknop();
    const tekst = document.createElement('span');
    tekst.className = 'kaart-thuis-tekst';
    tekst.textContent = woord[taal];
    thuis.append(knop, tekst);
    knop.addEventListener('click', () => praat(kaart, taal, woord.id));
    kaart.append(thuis);
  }
  return kaart;
}

export function maakWoordKaartje(woord) {
  const k = document.createElement('div');
  k.className = 'woordkaartje';
  k.dataset.id = woord.id;
  if (woord.categorie) k.dataset.categorie = woord.categorie;
  const tekst = document.createElement('span');
  tekst.className = 'woordkaartje-woord';
  tekst.textContent = woord.nl;
  tekst.lang = 'nl';
  const knop = maakLuisterknop();
  k.append(tekst, knop);
  knop.addEventListener('click', () => praat(k, 'nl', woord.id));
  return k;
}
