/**
 * Mirror external section apps into public/embedded so PWA, APK, AAB and IPA
 * can open every section without a network connection.
 */
import { mkdir, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outRoot = path.join(root, 'public', 'embedded');
const UA = 'Mozilla/5.0 (compatible; Droga365OfflineVendor/1.0)';

const SITES = [
  { id: 'msza', url: 'https://msza.pages.dev/' },
  { id: 'peligrim', url: 'https://peligrim365.pages.dev/' },
  { id: 'pieklo', url: 'https://pieklo-niebo.pages.dev/' },
  { id: 'plan', url: 'https://biblia365plan.pages.dev/' },
  { id: 'alex', url: 'https://widoki-alex-player.pages.dev/' },
  { id: 'via', url: 'https://via-air.pages.dev/' },
  { id: 'trinity', url: 'https://ww-trinity.pages.dev/' },
  { id: 'nav', url: 'https://peligrim-nav.pages.dev/' },
  { id: 'mapa', url: 'https://mapa-aon.pages.dev/' },
  {
    id: 'histada',
    url: 'https://histada-app.pages.dev/',
    extraPaths: [
      '/diament/',
      '/gra/',
      '/krag/',
      '/druk/',
      '/matryca/',
      '/shared/histada-core.css',
      '/shared/histada-core.js',
      '/shared/histada-network.js',
      '/shared/histada-data.js',
      '/shared/claude-shim.js',
      '/shared/favicon.svg',
      '/manifest.json',
      '/icons/icon-192.svg'
    ]
  }
];

async function fetchBuf(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return { buf: Buffer.from(await res.arrayBuffer()), type: res.headers.get('content-type') || '' };
}

function rewriteHtml(html, siteId) {
  let out = html;
  out = out.replace(/https:\/\/unpkg\.com\/leaflet@1\.9\.4\/dist\/leaflet\.(css|js)/g, '/embedded/vendor/leaflet/leaflet.$1');
  out = out.replace(/(src|href)=(["'])\/(?!embedded\/|universal-translator)/g, `$1=$2/embedded/${siteId}/`);
  if (!out.includes('/universal-translator.js')) {
    const tag = '<script src="/universal-translator.js" defer></script>';
    out = out.includes('</head>') ? out.replace('</head>', `${tag}\n</head>`) : tag + out;
  }
  return out;
}

function refsFrom(html) {
  const refs = new Set();
  const re = /(?:src|href)=["']([^"']+)["']/g;
  let m;
  while ((m = re.exec(html))) refs.add(m[1]);
  return [...refs];
}

function resolveRef(ref, site) {
  if (!ref || ref.startsWith('data:') || ref.startsWith('mailto:') || ref.startsWith('#') || ref.includes('${') || ref.includes('{')) return null;
  if (ref.startsWith('/embedded/vendor/') || ref.startsWith('/universal-translator.js')) return null;
  if (/^https?:\/\//i.test(ref)) {
    const host = new URL(site.url).host;
    const u = new URL(ref);
    if (u.host !== host) return null;
    const rel = decodeURIComponent(u.pathname).replace(/^\//, '');
    if (!rel || rel.includes('..')) return null;
    return { rel: rel.endsWith('/') ? `${rel}index.html` : rel, remote: u.href };
  }
  const prefix = `/embedded/${site.id}/`;
  if (ref.startsWith(prefix)) {
    let rel = ref.slice(prefix.length).split('#')[0].split('?')[0];
    if (!rel || rel.includes('..')) return null;
    if (rel.endsWith('/')) rel += 'index.html';
    return { rel, remote: new URL(rel, site.url).href };
  }
  if (ref.startsWith('/')) {
    let rel = ref.slice(1).split('#')[0].split('?')[0];
    if (!rel || rel.includes('..')) return null;
    return { rel, remote: new URL(`/${rel}`, site.url).href };
  }
  if (!ref.startsWith('//')) {
    let rel = ref.replace(/^\.\//, '').split('#')[0].split('?')[0];
    if (!rel || rel.includes('..')) return null;
    return { rel, remote: new URL(rel, site.url).href };
  }
  return null;
}

const saved = new Set();

async function saveRef(site, ref) {
  const resolved = resolveRef(ref, site);
  if (!resolved) return;
  const key = `${site.id}:${resolved.rel}`;
  if (saved.has(key)) return;
  saved.add(key);
  if (resolved.rel.length > 180) return;
  const dest = path.join(outRoot, site.id, resolved.rel);
  try {
    const { buf, type } = await fetchBuf(resolved.remote);
    if (buf.length > 12_000_000) {
      console.log('  skip large', resolved.rel, buf.length);
      return;
    }
    if (/\.(js|css)$/i.test(resolved.rel) && /text\/html/i.test(type)) {
      console.log('  miss html-fallback', resolved.rel);
      return;
    }
    await mkdir(path.dirname(dest), { recursive: true });
    const textLike = /html|javascript|css|json|svg|text/i.test(type) || /\.(html?|js|css|json|svg|webmanifest)$/i.test(resolved.rel);
    if (textLike && /\.html?$/i.test(resolved.rel)) {
      const html = rewriteHtml(buf.toString('utf8'), site.id);
      await writeFile(dest, html);
      for (const child of refsFrom(html)) await saveRef(site, child);
    } else {
      await writeFile(dest, buf);
    }
    console.log('  asset', site.id, resolved.rel, buf.length);
  } catch (err) {
    console.log('  miss', site.id, resolved.rel, err.message);
  }
}

async function vendorSite(site) {
  console.log('site', site.id);
  const { buf } = await fetchBuf(site.url);
  const html = rewriteHtml(buf.toString('utf8'), site.id);
  const dir = path.join(outRoot, site.id);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, 'index.html'), html);
  saved.add(`${site.id}:index.html`);
  for (const ref of refsFrom(html)) await saveRef(site, ref);
  for (const extra of site.extraPaths || []) {
    const remote = new URL(extra, site.url).href;
    let rel = extra.replace(/^\//, '');
    if (rel.endsWith('/')) rel += 'index.html';
    await saveRef(site, `/embedded/${site.id}/${rel}`);
    // saveRef uses remote from site url + rel, which matches extra
    if (!saved.has(`${site.id}:${rel}`)) {
      console.log('  extra not saved', rel);
    }
  }
}

await rm(outRoot, { recursive: true, force: true });
await mkdir(path.join(outRoot, 'vendor', 'leaflet'), { recursive: true });
for (const [url, name] of [
  ['https://unpkg.com/leaflet@1.9.4/dist/leaflet.css', 'leaflet.css'],
  ['https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', 'leaflet.js']
]) {
  const { buf } = await fetchBuf(url);
  await writeFile(path.join(outRoot, 'vendor', 'leaflet', name), buf);
  console.log('leaflet', name, buf.length);
}
for (const site of SITES) await vendorSite(site);
console.log('done', outRoot);
