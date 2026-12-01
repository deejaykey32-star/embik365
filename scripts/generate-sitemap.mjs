import fs from 'node:fs';
import path from 'node:path';

const PL_ORIGIN = 'https://widokinaraj.pl';
const EN_ORIGIN = 'https://viewsofparadise.pl';
const TODAY = new Date().toISOString().slice(0, 10);

const CORE_ROUTES = [
  { path: '/', priority: '1.0', changefreq: 'daily' },
  { path: '/wnr365', priority: '0.95', changefreq: 'daily' },
  { path: '/rhz365', priority: '0.90', changefreq: 'daily' },
  { path: '/nowyrhz', priority: '0.90', changefreq: 'daily' },
  { path: '/biblia365', priority: '0.90', changefreq: 'daily' },
  { path: '/ebook-wnr', priority: '0.85', changefreq: 'weekly' },
  { path: '/ebook-rhz', priority: '0.85', changefreq: 'weekly' },
  { path: '/ebook-nowyrhz', priority: '0.85', changefreq: 'weekly' },
  { path: '/ebook-biblia', priority: '0.85', changefreq: 'weekly' },
  { path: '/peligrim365', priority: '0.85', changefreq: 'weekly' },
  { path: '/msza', priority: '0.80', changefreq: 'daily' },
  { path: '/pieklo-niebo', priority: '0.80', changefreq: 'monthly' },
  { path: '/ksiazki', priority: '0.85', changefreq: 'monthly' },
  { path: '/radio', priority: '0.80', changefreq: 'weekly' },
  { path: '/wideo', priority: '0.75', changefreq: 'weekly' },
  { path: '/histada', priority: '0.75', changefreq: 'monthly' },
  { path: '/grafika', priority: '0.70', changefreq: 'weekly' },
  { path: '/llms.txt', priority: '0.60', changefreq: 'monthly', raw: true },
];

function buildAlternates(routePath) {
  const plUrl = `${PL_ORIGIN}${routePath}`;
  const enUrl = `${EN_ORIGIN}${routePath}`;
  const sep = routePath.includes('?') ? '&' : '?';
  return [
    `    <xhtml:link rel="alternate" hreflang="pl-PL" href="${plUrl}" />`,
    `    <xhtml:link rel="alternate" hreflang="pl" href="${plUrl}" />`,
    `    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}" />`,
    `    <xhtml:link rel="alternate" hreflang="en-US" href="${enUrl}" />`,
    `    <xhtml:link rel="alternate" hreflang="en-GB" href="${enUrl}" />`,
    `    <xhtml:link rel="alternate" hreflang="de" href="${enUrl}${sep}lang=de" />`,
    `    <xhtml:link rel="alternate" hreflang="es" href="${enUrl}${sep}lang=es" />`,
    `    <xhtml:link rel="alternate" hreflang="fr" href="${enUrl}${sep}lang=fr" />`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${enUrl}" />`,
  ].join('\n');
}

function buildUrlBlock(loc, routePath, priority, changefreq, includeAlternates = true) {
  return [
    '  <url>',
    `    <loc>${loc}</loc>`,
    `    <lastmod>${TODAY}</lastmod>`,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    includeAlternates ? buildAlternates(routePath) : null,
    '  </url>',
  ]
    .filter(Boolean)
    .join('\n');
}

const urlBlocks = [];
for (const r of CORE_ROUTES) {
  urlBlocks.push(buildUrlBlock(`${PL_ORIGIN}${r.path}`, r.path, r.priority, r.changefreq, !r.raw));
  if (!r.raw) {
    urlBlocks.push(buildUrlBlock(`${EN_ORIGIN}${r.path}`, r.path, r.priority, r.changefreq, true));
  }
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlBlocks.join('\n')}
</urlset>
`;

const outPath = path.resolve(process.cwd(), 'public', 'sitemap.xml');
fs.writeFileSync(outPath, xml, 'utf8');
console.log(`Generated ${outPath} with ${urlBlocks.length} URL entries.`);
