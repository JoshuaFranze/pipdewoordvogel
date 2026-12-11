#!/usr/bin/env node
// Maakt alle mp3-geluiden voor Pip de Woordvogel met Microsoft Azure Speech.
//
// Gebruik (vanuit de hoofdmap van het project):
//   export AZURE_SPEECH_KEY="jouw-sleutel"
//   export AZURE_SPEECH_REGION="westeurope"      (mag je weglaten, dit is de standaard)
//   node tools/maak-geluiden.mjs
//
// Opties:
//   --droog            laat alleen zien wat er gemaakt zou worden (geen sleutel nodig)
//   --opnieuw          bestaande bestanden toch overschrijven (let op: ook eigen opnames!)
//   --taal ar          alleen deze taal (nl, tr, ar, pt of en); meerdere kan met een komma: --taal tr,ar
//   --alleen vis,maan  alleen deze id's (woorden, categorieën, zinnen, of "hallo")
//
// Er is geen installatie nodig (Node 18 of nieuwer, geen extra pakketten).

import { mkdir, writeFile, access } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// ---------------------------------------------------------------------------
// Instellingen: stemmen
// ---------------------------------------------------------------------------
// Voor Braziliaans Portugees in plaats van Europees: zet bij 'pt' zowel
// de stem als 'lang' om:
//   stem: 'pt-BR-FranciscaNeural', lang: 'pt-BR'
// (Vergeet niet ook bcp in js/woorden.js naar 'pt-BR' te zetten.)
const STEMMEN = {
  nl: { stem: 'nl-NL-FennaNeural',  lang: 'nl-NL' },
  tr: { stem: 'tr-TR-EmelNeural',   lang: 'tr-TR' },
  ar: { stem: 'ar-SY-AmanyNeural',  lang: 'ar-SY' },
  pt: { stem: 'pt-PT-RaquelNeural', lang: 'pt-PT' },
  en: { stem: 'en-GB-SoniaNeural',  lang: 'en-GB' },
};

const TEMPO_ZIN = '-15%';    // zinnen en 'hallo'
const TEMPO_WOORD = '-25%';  // losse woorden en categorieën: extra rustig
const MAX_TEGELIJK = 2;
const MAX_POGINGEN = 5;

// ---------------------------------------------------------------------------
const hier = dirname(fileURLToPath(import.meta.url));
const root = resolve(hier, '..');

function leesOpties(argv) {
  const o = { droog: false, opnieuw: false, talen: null, alleen: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--droog') o.droog = true;
    else if (a === '--opnieuw') o.opnieuw = true;
    else if (a === '--taal') o.talen = (argv[++i] || '').split(',').filter(Boolean);
    else if (a === '--alleen') o.alleen = (argv[++i] || '').split(',').filter(Boolean);
    else if (a === '--help' || a === '-h') { o.help = true; }
    else { console.error(`Onbekende optie: ${a}`); process.exit(1); }
  }
  return o;
}

const opties = leesOpties(process.argv.slice(2));
if (opties.help) {
  console.log('Gebruik: node tools/maak-geluiden.mjs [--droog] [--opnieuw] [--taal ar,tr] [--alleen vis,maan]');
  process.exit(0);
}

const woordenPad = process.env.WOORDEN_PAD
  ? resolve(process.env.WOORDEN_PAD)
  : join(root, 'js', 'woorden.js');
const { TALEN, THUISTALEN, CATEGORIEEN, WOORDEN, ZINNEN } = await import(pathToFileURL(woordenPad).href);

// ---- lijst met klussen opbouwen ----
function bouwKlussen() {
  const klussen = [];
  const voeg = (taal, id, tekst, soort) => {
    if (!tekst) return;
    klussen.push({
      taal, id, tekst, soort,
      tempo: soort === 'woord' || soort === 'categorie' ? TEMPO_WOORD : TEMPO_ZIN,
      pad: join(root, 'audio', taal, `${id}.mp3`),
    });
  };
  const talen = ['nl', ...THUISTALEN];
  for (const taal of talen) {
    for (const w of WOORDEN) voeg(taal, w.id, w[taal], 'woord');
    for (const c of CATEGORIEEN) voeg(taal, c.id, c[taal], 'categorie');
    for (const z of ZINNEN) voeg(taal, z.id, z[taal], 'zin');
    if (taal !== 'nl') voeg(taal, 'hallo', TALEN[taal]?.hallo, 'zin');
  }
  return klussen.filter(k =>
    (!opties.talen || opties.talen.includes(k.taal)) &&
    (!opties.alleen || opties.alleen.includes(k.id)));
}

const xmlEscape = t => t
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&apos;');

// Uitspraak-hulp: als een woord nog steeds verkeerd klinkt, zet je hier per taal
// een stukje SSML neer dat in plaats van de tekst wordt uitgesproken.
// Voorbeeld met klanken (IPA): bad: '<phoneme alphabet="ipa" ph="bɑt">bad</phoneme>'
// Of gewoon anders gespeld:     tv: 'teevee'
const UITSPRAAK = {
  nl: {},
  tr: {
    mond: '<phoneme alphabet="ipa" ph="aːˈɯz">ağız</phoneme>',      // score 61 -> 80
  },
  ar: {},
  pt: {
    oog: '<phoneme alphabet="ipa" ph="ˈoʎu">olho</phoneme>',        // score 35 -> 95
  },
  en: {},
};

function maakSsml(k) {
  const { stem, lang } = STEMMEN[k.taal];
  const eigen = UITSPRAAK[k.taal] && UITSPRAAK[k.taal][k.id];
  const inhoud = eigen || xmlEscape(k.tekst);
  // <lang> zegt de stem expliciet welke taal het is. Zonder dit gokt de stem bij
  // losse woorden soms zelf, en dan wordt "bad" Engels uitgesproken ("bed").
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${lang}">` +
    `<voice name="${stem}"><lang xml:lang="${lang}"><prosody rate="${k.tempo}">${inhoud}</prosody></lang></voice></speak>`;
}

const bestaat = p => access(p).then(() => true, () => false);
const wacht = ms => new Promise(r => setTimeout(r, ms));

async function haalAudio(k, sleutel, regio) {
  const url = `https://${regio}.tts.speech.microsoft.com/cognitiveservices/v1`;
  for (let poging = 1; ; poging++) {
    let antwoord;
    try {
      antwoord = await fetch(url, {
        method: 'POST',
        headers: {
          'Ocp-Apim-Subscription-Key': sleutel,
          'Content-Type': 'application/ssml+xml',
          'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
          'User-Agent': 'pip-woordvogel',
        },
        body: maakSsml(k),
      });
    } catch (fout) {
      if (poging >= MAX_POGINGEN) throw new Error(`netwerkfout: ${fout.message}`);
      await wacht(1000 * 2 ** poging);
      continue;
    }
    if (antwoord.ok) return Buffer.from(await antwoord.arrayBuffer());
    const tijdelijk = antwoord.status === 429 || antwoord.status >= 500;
    if (tijdelijk && poging < MAX_POGINGEN) {
      const ra = Number(antwoord.headers.get('retry-after'));
      await wacht(ra > 0 ? ra * 1000 : 1000 * 2 ** poging);
      continue;
    }
    const uitleg = antwoord.status === 401 || antwoord.status === 403
      ? ' (controleer je sleutel en regio)' : '';
    throw new Error(`Azure gaf status ${antwoord.status}${uitleg}`);
  }
}

// ---- uitvoeren ----
const alle = bouwKlussen();
if (alle.length === 0) {
  console.log('Niets te doen: geen enkel geluid past bij je filters.');
  process.exit(0);
}

const teDoen = [];
const overgeslagen = [];
for (const k of alle) {
  if (!opties.opnieuw && await bestaat(k.pad)) overgeslagen.push(k);
  else teDoen.push(k);
}

const kort = k => `audio/${k.taal}/${k.id}.mp3`;

if (opties.droog) {
  console.log('DROGE RUN: er wordt niets gemaakt en Azure wordt niet aangeroepen.\n');
  for (const k of teDoen) console.log(`  zou maken: ${kort(k)}  (${STEMMEN[k.taal].stem}, tempo ${k.tempo})  "${k.tekst}"`);
  for (const k of overgeslagen) console.log(`  bestaat al, overslaan: ${kort(k)}`);
  console.log(`\nSamenvatting: ${teDoen.length} te maken, ${overgeslagen.length} bestaan al.`);
  process.exit(0);
}

const sleutel = process.env.AZURE_SPEECH_KEY;
const regio = process.env.AZURE_SPEECH_REGION || 'westeurope';
if (!sleutel) {
  console.error('Er is geen AZURE_SPEECH_KEY ingesteld.');
  console.error('Zet hem eerst, bijvoorbeeld:  export AZURE_SPEECH_KEY="jouw-sleutel"');
  console.error('Zie de README voor hoe je een gratis sleutel maakt. Met --droog kun je al zien wat er zou gebeuren.');
  process.exit(1);
}

console.log(`${teDoen.length} geluiden maken, ${overgeslagen.length} bestaan al (regio: ${regio}).`);
if (overgeslagen.length) console.log('Bestaande bestanden blijven staan. Gebruik --opnieuw om ze te overschrijven.');

let gemaakt = 0;
const mislukt = [];
let volgende = 0;
let klaar = 0;

async function werker() {
  while (volgende < teDoen.length) {
    const k = teDoen[volgende++];
    try {
      const data = await haalAudio(k, sleutel, regio);
      await mkdir(dirname(k.pad), { recursive: true });
      await writeFile(k.pad, data);
      gemaakt++;
      console.log(`[${++klaar}/${teDoen.length}] gemaakt: ${kort(k)}  "${k.tekst}"`);
    } catch (fout) {
      mislukt.push({ k, reden: fout.message });
      console.log(`[${++klaar}/${teDoen.length}] MISLUKT: ${kort(k)}  (${fout.message})`);
    }
  }
}
await Promise.all(Array.from({ length: MAX_TEGELIJK }, werker));

console.log('\nKlaar.');
console.log(`  Gemaakt:        ${gemaakt}`);
console.log(`  Overgeslagen:   ${overgeslagen.length}`);
console.log(`  Mislukt:        ${mislukt.length}`);
if (mislukt.length) {
  for (const m of mislukt) console.log(`    - ${kort(m.k)}: ${m.reden}`);
  console.log('Draai het script gewoon nog een keer: alleen wat ontbreekt wordt opnieuw gemaakt.');
  process.exit(1);
}
