/**
 * Translate long scripture passages (the quote shown in the rosary readers)
 * into every supported language and merge them into public/i18n/dom/<lang>.json.
 * Keys are the exact Polish passage strings the DOM translator looks up.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LANGS = ['en', 'es', 'it', 'de', 'fr', 'pt', 'uk', 'cs', 'sk', 'hu', 'ro', 'lt', 'el', 'ru'];
const POL = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/;
const CONCURRENCY = 4;
let nextSlot = 0;

async function pace() {
  const wait = Math.max(0, nextSlot - Date.now());
  nextSlot = Math.max(nextSlot, Date.now()) + 180;
  if (wait) await new Promise((r) => setTimeout(r, wait));
}

function decodeJsonString(raw) {
  return JSON.parse(`"${raw}"`);
}

function splitLongQuote(text, maxLen = 1000) {
  if (text.length <= maxLen) return [text];
  const chunks = [];
  const sentences = text.split(/(?<=[.!?])\s+/);
  let current = '';
  for (const sentence of sentences) {
    if (!current) current = sentence;
    else if (current.length + 1 + sentence.length <= maxLen) current += ` ${sentence}`;
    else {
      chunks.push(current);
      current = sentence;
    }
  }
  if (current) {
    if (current.length > maxLen) {
      for (let i = 0; i < current.length; i += maxLen) chunks.push(current.slice(i, i + maxLen));
    } else chunks.push(current);
  }
  return chunks.length ? chunks : [text];
}

async function translateChunk(chunk, lang) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=pl&tl=${encodeURIComponent(lang)}&dt=t&q=${encodeURIComponent(chunk)}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(25000) });
  if (res.status === 429) {
    const fallback = await fetch('https://widokinaraj.pl/api/translate-batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetLang: lang, texts: [chunk] }),
      signal: AbortSignal.timeout(40000)
    });
    if (fallback.ok) {
      const data = await fallback.json();
      const text = data?.translations?.[0];
      if (data?.success && typeof text === 'string' && text.trim()) return text.trim();
    }
    throw new Error(`429 ${lang}`);
  }
  if (!res.ok) throw new Error(`${res.status} ${lang}`);
  const json = await res.json();
  if (!Array.isArray(json) || !Array.isArray(json[0])) throw new Error(`bad payload ${lang}`);
  return json[0].map((part) => (Array.isArray(part) ? part[0] : '')).join('').trim();
}

async function translatePassage(text, lang) {
  const parts = splitLongQuote(text, 1000);
  const out = [];
  for (const part of parts) {
    let translated = '';
    for (let attempt = 0; attempt < 6 && !translated; attempt++) {
      try {
        await pace();
        translated = await translateChunk(part, lang);
      } catch (err) {
        const penalty = String(err.message).includes('429') ? 4000 : 700;
        process.stdout.write(`  retry ${lang} ${err.message}\n`);
        await new Promise((r) => setTimeout(r, penalty * (attempt + 1)));
      }
    }
    if (!translated) return '';
    out.push(translated);
  }
  return out.join(' ');
}

async function pool(items, limit, worker) {
  let index = 0;
  async function run() {
    while (index < items.length) {
      const current = index;
      index += 1;
      await worker(items[current], current);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => run()));
}

const dataDir = path.join(root, 'src', 'data');
const passages = new Set();
for (const name of await readdir(dataDir)) {
  if (!name.endsWith('.ts')) continue;
  const text = await readFile(path.join(dataDir, name), 'utf8');
  for (const match of text.matchAll(/"passage":\s*"((?:\\.|[^"\\])*)"/g)) {
    let value = '';
    try {
      value = decodeJsonString(match[1]).replace(/\s+/g, ' ').trim();
    } catch {
      continue;
    }
    if (value.length > 200 && POL.test(value)) passages.add(value);
  }
}
const sources = [...passages];
console.log('long passages', sources.length);

const outDir = path.join(root, 'public', 'i18n', 'dom');

for (const lang of LANGS) {
  const dest = path.join(outDir, `${lang}.json`);
  let pack = {};
  try {
    pack = JSON.parse(await readFile(dest, 'utf8'));
  } catch {
    pack = {};
  }
  const todo = sources.filter((source) => !(pack[source] && String(pack[source]).trim() && pack[source] !== source));
  console.log(lang, 'todo', todo.length, 'have', Object.keys(pack).length);
  let done = 0;
  let writing = Promise.resolve();
  await pool(todo, CONCURRENCY, async (source) => {
    const translated = await translatePassage(source, lang);
    done += 1;
    if (!translated || translated === source) {
      process.stdout.write(`  ${lang} skip ${done}/${todo.length}\n`);
      return;
    }
    if (!['cs', 'sk', 'lt'].includes(lang) && (translated.match(/[ąęłńśźżĄĘŁŃŚŹŻ]/g) || []).length > 6) {
      process.stdout.write(`  ${lang} still-polish ${done}/${todo.length}\n`);
      return;
    }
    pack[source] = translated;
    if (done % 40 === 0) {
      const snapshot = JSON.stringify(pack);
      writing = writing.then(() => writeFile(dest, snapshot));
      process.stdout.write(`  ${lang} ${done}/${todo.length}\n`);
    }
  });
  await writing;
  await writeFile(dest, JSON.stringify(pack));
  console.log('saved', lang, Object.keys(pack).length);
}
