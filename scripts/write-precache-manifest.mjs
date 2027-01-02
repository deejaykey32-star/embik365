/**
 * List all core offline resources of widokinaraj.pl that the service worker should precache.
 * Scans dist/ (when built) or falls back to public/, and writes precache-manifest.json
 * to both dist/ (if present) and public/.
 */
import { readdir, writeFile, stat, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const publicDir = path.join(root, 'public');

async function exists(dir) {
  try {
    await access(dir);
    return true;
  } catch {
    return false;
  }
}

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

const hasDist = await exists(distDir);
const scanRoot = hasDist ? distDir : publicDir;

const urlSet = new Set([
  '/universal-translator.js',
  '/auto-translate.js',
  '/RHZ365-Cisza-33min.html',
]);

let totalBytes = 0;
const addedSizes = new Map();

function addUrl(relPath, size) {
  const url = '/' + relPath.split(path.sep).join('/');
  if (!urlSet.has(url)) {
    urlSet.add(url);
    addedSizes.set(url, size);
    totalBytes += size;
  }
}

// Track sizes for explicit root files if present
for (const rootFile of ['universal-translator.js', 'auto-translate.js', 'RHZ365-Cisza-33min.html']) {
  try {
    const info = await stat(path.join(scanRoot, rootFile));
    totalBytes += info.size;
  } catch {
    // optional
  }
}

// 1. Built Vite assets (JS, CSS, SVG, small/medium images <= 2 MB; exclude pdf/mp4/webm/zip/docx & large gifs)
if (hasDist) {
  const assetsDir = path.join(distDir, 'assets');
  for (const file of await walk(assetsDir)) {
    if (/\.(pdf|mp4|webm|zip|docx|apk|aab|ipa)$/i.test(file)) continue;
    const info = await stat(file);
    if (info.size > 2_000_000) continue;
    addUrl(path.relative(distDir, file), info.size);
  }
}

// 2. Embedded sub-apps (all sections offline)
const embeddedDir = path.join(scanRoot, 'embedded');
for (const file of await walk(embeddedDir)) {
  if (/\.(zip|ipa|apk|aab|mp4|webm|docx)$/i.test(file)) continue;
  const info = await stat(file);
  if (info.size > 8_000_000) continue;
  addUrl(path.relative(scanRoot, file), info.size);
}

// 3. Interactive Bible atlas (11 modules)
try {
  const szlakiPath = path.join(scanRoot, 'materialy', 'szlaki-biblijne.html');
  const info = await stat(szlakiPath);
  addUrl(path.join('materialy', 'szlaki-biblijne.html'), info.size);
} catch {
  // optional
}

// 4. Standalone interactive modules, fonts, and data
const EXTRA_DIRS = [
  'klepsydra',
  'klepsydra3D',
  'piramidy3D',
  'model-8',
  'siec',
  'mapa',
  'nowyrhz',
  'fonts',
  'data',
  'i18n',
];

for (const sub of EXTRA_DIRS) {
  const targetDir = path.join(scanRoot, sub);
  for (const file of await walk(targetDir)) {
    if (/\.(zip|ipa|apk|aab|mp4|webm|docx|pdf)$/i.test(file)) continue;
    const info = await stat(file);
    if (info.size > 8_000_000) continue;
    addUrl(path.relative(scanRoot, file), info.size);
  }
}

const urls = Array.from(urlSet).sort();
const payload = JSON.stringify({ urls }, null, 2);

await writeFile(path.join(publicDir, 'precache-manifest.json'), payload);
if (hasDist) {
  await writeFile(path.join(distDir, 'precache-manifest.json'), payload);
}

console.log(
  `precache-manifest.json written (${hasDist ? 'dist + public' : 'public'}): ${urls.length} urls, ~${(totalBytes / (1024 * 1024)).toFixed(2)} MB`
);
