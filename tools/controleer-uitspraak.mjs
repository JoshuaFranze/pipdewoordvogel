#!/usr/bin/env node
// Controleert de uitspraak van alle mp3's met Azure Uitspraakbeoordeling
// (Pronunciation Assessment). Elke opname krijgt een score van 0-100,
// ook per klank. Lage scores worden bovenaan het rapport gezet.
//
// Nodig: ffmpeg, en dezelfde Azure Speech-sleutel als maak-geluiden.mjs.
//   AZURE_SPEECH_KEY=...  AZURE_SPEECH_REGION=northeurope  node tools/controleer-uitspraak.mjs
// Opties:
//   --taal nl,tr       alleen deze talen
//   --alleen bad,vis   alleen deze id's
//   --grens 80         alles onder deze score komt in de lijst "nakijken" (standaard 80)
//
// Let op: de beoordeling is bedoeld voor zinnen; bij hele korte woorden is hij soms
// wat streng. Gebruik het rapport als lijstje om na te luisteren, niet als eindoordeel.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { WOORDEN, CATEGORIEEN, ZINNEN, TALEN, THUISTALEN } = await import(pathToFileURL(join(ROOT, 'js/woorden.js')).href);

const args = process.argv.slice(2);
const optie = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const talenFilter = optie('--taal')?.split(',');
const alleenFilter = optie('--alleen')?.split(',');
const GRENS = Number(optie('--grens') || 80);

const KEY = process.env.AZURE_SPEECH_KEY;
const REGIO = process.env.AZURE_SPEECH_REGION || 'westeurope';
if (!KEY) { console.error('Zet eerst AZURE_SPEECH_KEY (zie README).'); process.exit(1); }

// Taalcodes voor de beoordeling. Syrisch-Arabisch wordt niet ondersteund:
// daarvoor gebruiken we Saoedisch-Arabisch als benadering.
const LOCALE = { nl: 'nl-NL', tr: 'tr-TR', ar: 'ar-SA', pt: 'pt-PT', en: 'en-GB' };

const taken = [];
const alles = [...WOORDEN, ...CATEGORIEEN, ...ZINNEN];
for (const taal of ['nl', ...THUISTALEN]) {
  if (talenFilter && !talenFilter.includes(taal)) continue;
  for (const x of alles) {
    if (!x[taal]) continue;
    if (alleenFilter && !alleenFilter.includes(x.id)) continue;
    taken.push({ taal, id: x.id, tekst: x[taal] });
  }
  if (taal !== 'nl' && TALEN[taal].hallo && (!alleenFilter || alleenFilter.includes('hallo'))) taken.push({ taal, id: 'hallo', tekst: TALEN[taal].hallo });
}

const tmp = mkdtempSync(join(tmpdir(), 'pip-'));
const zonderLeestekens = t => t.replace(/[!?.,،؟¡¿]/g, '').trim();

async function beoordeel(t) {
  const mp3 = join(ROOT, 'audio', t.taal, `${t.id}.mp3`);
  if (!existsSync(mp3)) return { ...t, fout: 'bestand ontbreekt' };
  const wav = join(tmp, `${t.taal}-${t.id}.wav`);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', mp3, '-ar', '16000', '-ac', '1', wav]);
  const kop = Buffer.from(JSON.stringify({
    ReferenceText: zonderLeestekens(t.tekst), GradingSystem: 'HundredMark', Granularity: 'Phoneme', Dimension: 'Comprehensive',
  })).toString('base64');
  const url = `https://${REGIO}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=${LOCALE[t.taal]}&format=detailed`;
  for (let poging = 1; poging <= 4; poging++) {
    try {
      const r = await fetch(url, {
        method: 'POST',
        headers: {
          'Ocp-Apim-Subscription-Key': KEY,
          'Pronunciation-Assessment': kop,
          'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000',
        },
        body: readFileSync(wav),
      });
      if (r.status === 429 || r.status >= 500) { await new Promise(z => setTimeout(z, 1500 * poging)); continue; }
      const d = await r.json();
      const b = (d.NBest || [])[0];
      if (!b) return { ...t, fout: `niets herkend (${d.RecognitionStatus})`, score: 0 };
      const woorden = (b.Words || []).map(w => ({ w: w.Word, s: w.AccuracyScore, type: w.ErrorType }));
      return { ...t, score: b.AccuracyScore, gehoord: b.Lexical, woorden };
    } catch (e) {
      if (poging === 4) return { ...t, fout: e.message };
      await new Promise(z => setTimeout(z, 1000 * poging));
    }
  }
  return { ...t, fout: 'te vaak geprobeerd' };
}

const uitslag = [];
let klaar = 0;
const rij = [...taken];
async function werker() {
  while (rij.length) {
    const t = rij.shift();
    const u = await beoordeel(t);
    uitslag.push(u);
    klaar++;
    process.stdout.write(`\r${klaar}/${taken.length} beoordeeld`);
  }
}
await Promise.all([werker(), werker(), werker()]);
console.log('\n');

uitslag.sort((a, b) => (a.score ?? -1) - (b.score ?? -1));
const nakijken = uitslag.filter(u => u.fout || u.score < GRENS);
const regels = [
  `# Uitspraakcontrole`,
  ``,
  `${uitslag.length} opnames beoordeeld. Grens: ${GRENS}. Na te luisteren: ${nakijken.length}.`,
  `Arabisch is beoordeeld met Saoedisch-Arabisch (ar-SA), want Syrisch wordt niet ondersteund: daar zijn lagere scores normaal.`,
  `Engels: de Britse beoordeling (en-GB) rekent met Amerikaanse klanken en is te streng voor een Britse stem (bv. "car" zonder r). Kijk bij Engels vooral of de kolom "gehoord" klopt.`,
  ``,
  `| taal | id | tekst | score | gehoord | zwakke woorden |`,
  `|---|---|---|---|---|---|`,
  ...nakijken.map(u => `| ${u.taal} | ${u.id} | ${u.tekst} | ${u.fout ? 'FOUT: ' + u.fout : u.score} | ${u.gehoord ?? ''} | ${(u.woorden || []).filter(w => w.s < GRENS).map(w => `${w.w} (${w.s}${w.type && w.type !== 'None' ? ', ' + w.type : ''})`).join(', ')} |`),
  ``,
  `## Gemiddelde per taal`,
  ...['nl', 'tr', 'ar', 'pt', 'en'].map(taal => {
    const s = uitslag.filter(u => u.taal === taal && typeof u.score === 'number');
    return s.length ? `- ${taal}: ${(s.reduce((a, u) => a + u.score, 0) / s.length).toFixed(1)} (${s.length} opnames)` : null;
  }).filter(Boolean),
];
const rapport = join(ROOT, 'tools', 'uitspraak-rapport.md');
writeFileSync(rapport, regels.join('\n') + '\n');
writeFileSync(join(tmp, 'alles.json'), JSON.stringify(uitslag, null, 1));
console.log(regels.slice(0, 7 + Math.min(nakijken.length, 40)).join('\n'));
console.log(`\nVolledig rapport: tools/uitspraak-rapport.md   (ruwe data: ${join(tmp, 'alles.json')})`);
