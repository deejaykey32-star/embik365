/** List offline section files the service worker should precache. */
import { readdir, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const embedded = path.join(root, 'public', 'embedded');
const i18n = path.join(root, 'public', 'i18n');

async function walk(dir, acc = []) {
  let entries = [];
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return acc;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

const urls = ['/universal-translator.js', '/auto-translate.js'];
for (const file of await walk(embedded)) {
  if (/\.(zip|ipa|apk|aab|mp4|webm)$/i.test(file)) continue;
  const info = await stat(file);
  if (info.size > 8_000_000) continue;
  const rel = path.relative(path.join(root, 'public'), file).split(path.sep).join('/');
  urls.push('/' + rel);
}
for (const file of await walk(i18n)) {
  const rel = path.relative(path.join(root, 'public'), file).split(path.sep).join('/');
  urls.push('/' + rel);
}

await writeFile(path.join(root, 'public', 'precache-manifest.json'), JSON.stringify({ urls }, null, 2));
console.log('precache urls', urls.length);
