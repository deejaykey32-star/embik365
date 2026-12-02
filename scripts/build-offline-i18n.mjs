/**
 * Build offline translation dictionaries for every supported language.
 * Packs live in public/i18n/dom/<lang>.json and are shipped with the PWA and mobile apps.
 */
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LANGS = ['en', 'es', 'it', 'de', 'fr', 'pt', 'uk', 'cs', 'sk', 'hu', 'ro', 'lt', 'el', 'ru', 'la'];
const UI_LANGS = ['cs', 'sk', 'hu', 'ro', 'lt', 'el', 'ru'];
const POL = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/;
const MAX_STRINGS = 260;
const API = 'https://widokinaraj.pl/api/translate-batch';

async function walk(dir, acc = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, acc);
    else if (/\.(js|html|mjs)$/i.test(entry.name) && !entry.name.endsWith('.zip')) acc.push(full);
  }
  return acc;
}

function extractStrings(text) {
  const found = new Set();
  const patterns = [/ `([^`\\]{2,220})` /g, /`([^`\\]{2,220})`/g, /"([^"\\]{2,220})"/g, /'([^'\\]{2,220})'/g];
  for (const re of patterns) {
    let m;
    const rx = new RegExp(re.source, 'g');
    while ((m = rx.exec(text))) {
      const value = m[1].replace(/\\n/g, ' ').replace(/\s+/g, ' ').trim();
      if (value.length < 2 || value.length > 220) continue;
      if (!POL.test(value)) continue;
      if (/https?:|function |=>|<\/?[a-z]/i.test(value)) continue;
      found.add(value);
    }
  }
  return found;
}

async function translateBatch(lang, texts) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ targetLang: lang, texts }),
    signal: AbortSignal.timeout(25000)
  });
  if (!res.ok) throw new Error(`${res.status} ${lang}`);
  const data = await res.json();
  if (!data?.success || !Array.isArray(data.translations)) throw new Error(`bad payload ${lang}`);
  return data.translations;
}

async function translateAll(lang, strings) {
  const out = {};
  const batchSize = 20;
  for (let i = 0; i < strings.length; i += batchSize) {
    const batch = strings.slice(i, i + batchSize);
    let translated = null;
    for (let attempt = 0; attempt < 3 && !translated; attempt++) {
      try {
        translated = await translateBatch(lang, batch);
      } catch (err) {
        console.log('  retry', lang, i, err.message);
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
    }
    if (!translated) {
      console.log('  give up batch', lang, i);
      continue;
    }
    batch.forEach((src, idx) => {
      const value = typeof translated[idx] === 'string' ? translated[idx].trim() : '';
      if (value && value !== src) out[src] = value;
    });
    process.stdout.write(`  ${lang} ${Math.min(i + batch.length, strings.length)}/${strings.length}\n`);
  }
  return out;
}

const files = await walk(path.join(root, 'public', 'embedded'));
const bag = new Set();
for (const file of files) {
  if (file.includes(`${path.sep}vendor${path.sep}`)) continue;
  const statSize = (await readFile(file)).length;
  if (statSize > 1_600_000) continue;
  const text = await readFile(file, 'utf8');
  for (const value of extractStrings(text)) bag.add(value);
}

const uiSrc = await readFile(path.join(root, 'src', 'utils', 'translationService.ts'), 'utf8');
const plBlock = uiSrc.slice(uiSrc.indexOf('pl: {'), uiSrc.indexOf('en: {'));
const uiPairs = [...plBlock.matchAll(/([A-Za-z0-9_]+):\s*'((?:\\'|[^'])*)'/g)].map((m) => [m[1], m[2].replace(/\\'/g, "'")]);
for (const [, value] of uiPairs) bag.add(value);

const uiValues = new Set(uiPairs.map((pair) => pair[1]));
const phrases = [...bag].filter((value) => value.includes(' ') && value.length >= 12 && value.length <= 200);
const strings = [...uiValues, ...phrases.filter((value) => !uiValues.has(value))].slice(0, MAX_STRINGS);
console.log('strings', strings.length, 'files', files.length);

await mkdir(path.join(root, 'public', 'i18n', 'dom'), { recursive: true });

const uiByLang = {};
const pending = [];
for (const lang of LANGS) {
  const dest = path.join(root, 'public', 'i18n', 'dom', `${lang}.json`);
  try {
    const existing = JSON.parse(await readFile(dest, 'utf8'));
    if (existing && Object.keys(existing).length > 50) {
      console.log('skip', lang, Object.keys(existing).length);
      if (UI_LANGS.includes(lang)) {
        const dict = {};
        for (const [key, polish] of uiPairs) {
          if (existing[polish]) dict[key] = existing[polish];
        }
        uiByLang[lang] = dict;
      }
      continue;
    }
  } catch {
    // not written yet
  }
  pending.push(lang);
}

async function buildLang(lang) {
  console.log('lang', lang);
  const pack = await translateAll(lang, strings);
  await writeFile(path.join(root, 'public', 'i18n', 'dom', `${lang}.json`), JSON.stringify(pack));
  console.log('  saved', lang, Object.keys(pack).length);
  if (UI_LANGS.includes(lang)) {
    const dict = {};
    for (const [key, polish] of uiPairs) {
      if (pack[polish]) dict[key] = pack[polish];
    }
    uiByLang[lang] = dict;
  }
}

for (let i = 0; i < pending.length; i += 3) {
  await Promise.all(pending.slice(i, i + 3).map((lang) => buildLang(lang)));
}

const extraPath = path.join(root, 'src', 'utils', 'uiTranslationsExtra.ts');
const body = `/** Generated by scripts/build-offline-i18n.mjs — UI strings for languages outside UI_TRANSLATIONS. */\nexport const EXTRA_UI_TRANSLATIONS: Record<string, Record<string, string>> = ${JSON.stringify(uiByLang, null, 2)};\n`;
await writeFile(extraPath, body);
console.log('ui extra', extraPath);
