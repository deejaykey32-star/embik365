import { CycleDate, SectionEntry, SectionId, SectionMeta } from '../types';

const PL_ORIGIN = 'https://widokinaraj.pl';
const EN_ORIGIN = 'https://viewsofparadise.pl';

const SECTION_PATH_MAP: Partial<Record<SectionId, string>> = {
  info365: '/',
  wnr365: '/wnr365',
  wnr366: '/wnr365',
  rhz365: '/rhz365',
  nowyRHZ: '/nowyrhz',
  rozaniec_tradycyjny: '/rozaniec-tradycyjny',
  biblia365: '/biblia365',
  biblia365plan: '/biblia365plan',
  ebook_wnr: '/ebook-wnr',
  ebook_rhz: '/ebook-rhz',
  ebook_nowyrhz: '/ebook-nowyrhz',
  ebook_biblia: '/ebook-biblia',
  peligrim365: '/peligrim365',
  widoki_peligrim: '/widoki',
  msza: '/msza',
  liturgia: '/liturgia-online',
  spowiedz: '/spowiedz',
  pieklo_niebo: '/pieklo-niebo',
  swiatynia: '/swiatynia',
  ksiazki_amazon: '/ksiazki',
  portal_embik365: '/portal-embik365',
  radio: '/radio',
  wideo: '/wideo',
  histada: '/histada',
  alexplayer: '/alexplayer',
  grafika: '/grafika',
  bio365: '/bio365',
  ustawienia: '/ustawienia',
};

export function detectInitialLanguageFromHost(): string {
  if (typeof window === 'undefined') return 'pl';
  try {
    const params = new URLSearchParams(window.location.search);
    const qLang = (params.get('lang') || '').trim().toLowerCase();
    if (qLang && /^[a-z]{2}$/.test(qLang)) return qLang;

    const host = window.location.hostname.toLowerCase();
    if (host === 'viewsofparadise.pl' || host === 'www.viewsofparadise.pl') {
      return 'en';
    }
  } catch {
    // ignore
  }
  return 'pl';
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  if (typeof document === 'undefined') return;
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function stripMarkdownForMeta(text: string): string {
  return (text || '')
    .replace(/[#>*_`~]/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function applyRouteSeo(params: {
  section: SectionMeta;
  currentDate: CycleDate;
  currentLang: string;
  entry?: SectionEntry;
}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const { section, currentDate, currentLang, entry } = params;
  const host = window.location.hostname.toLowerCase();
  const isEnDomain = host === 'viewsofparadise.pl' || host === 'www.viewsofparadise.pl';
  const isTechnicalPagesHost = host.endsWith('.pages.dev');
  const isPolish = currentLang === 'pl';

  // 1. Atrybut <html lang="...">
  document.documentElement.lang = isPolish ? 'pl-PL' : currentLang || 'en';

  // 2. Ścieżka kanoniczna i tagi hreflang
  const routePath = SECTION_PATH_MAP[section.id] || '/';
  const plUrl = `${PL_ORIGIN}${routePath}`;
  const enUrl = `${EN_ORIGIN}${routePath}`;
  const canonicalUrl = isPolish && !isEnDomain ? plUrl : (currentLang === 'en' ? enUrl : `${enUrl}?lang=${encodeURIComponent(currentLang)}`);

  upsertLink('canonical', canonicalUrl);
  upsertLink('alternate', plUrl, 'pl-PL');
  upsertLink('alternate', plUrl, 'pl');
  upsertLink('alternate', enUrl, 'en');
  upsertLink('alternate', enUrl, 'en-US');
  upsertLink('alternate', enUrl, 'en-GB');
  upsertLink('alternate', `${enUrl}?lang=de`, 'de');
  upsertLink('alternate', `${enUrl}?lang=es`, 'es');
  upsertLink('alternate', `${enUrl}?lang=fr`, 'fr');
  upsertLink('alternate', enUrl, 'x-default');

  // 3. Ochrona subdomeny technicznej przed indeksowaniem
  upsertMeta(
    'name',
    'robots',
    isTechnicalPagesHost
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
  );

  // 4. Tytuł i meta opis zoptymalizowane pod SEO/GEO (PL & EN)
  const isHome = section.id === 'info365';
  const cleanEntryTitle = stripMarkdownForMeta(entry?.title || '').slice(0, 75);
  const cleanExcerpt = stripMarkdownForMeta(entry?.content || section.description || '').slice(0, 155);

  let title: string;
  let description: string;

  if (isHome) {
    title = isPolish
      ? 'Widoki na Raj (WnR365) — Eseje filozoficzne, refleksje o życiu, aforyzmy i ekosystem eMBiK'
      : 'Views of Paradise (WNR365) — Philosophical Essays, Reflections on Life & Aphorisms';
    description = isPolish
      ? 'Widoki na Raj (widokinaraj.pl / WNR365) — autorski projekt literacki i multimedialny: 365 dni esejów filozoficznych, aforyzmów, rozważań egzystencjalnych, e-booków flipbook, RHZ365, noweRHZ, Trynity i eMBiK.'
      : 'Views of Paradise (viewsofparadise.pl / WNR365) — independent literary & reflective digital platform: 365 days of philosophical essays, life aphorisms, existential thoughts, flipbook e-books, Trynity, eMBiK & noweRHZ.';
  } else {
    const brand = isPolish ? 'Widoki na Raj (WnR365)' : 'Views of Paradise (WNR365)';
    title = cleanEntryTitle
      ? `${section.name}: ${cleanEntryTitle} | ${brand}`
      : `${section.name} (${currentDate.displayDate}) | ${brand}`;
    description = cleanExcerpt
      ? `${cleanExcerpt}${cleanExcerpt.length >= 150 ? '…' : ''}`
      : section.description;
  }

  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:type', isHome ? 'website' : 'article');
  upsertMeta('property', 'og:locale', isPolish ? 'pl_PL' : 'en_US');
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);

  // 5. Dynamiczny JSON-LD BlogPosting / Article dla aktywnego wpisu/rozważania
  const dynamicScriptId = 'wnr365-dynamic-jsonld';
  let scriptEl = document.getElementById(dynamicScriptId) as HTMLScriptElement | null;
  if (!isHome && entry?.content) {
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = dynamicScriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    const articleSchema = {
      '@context': 'https://schema.org',
      '@type': section.id === 'wnr365' || section.id === 'ebook_wnr' ? 'BlogPosting' : 'Article',
      headline: cleanEntryTitle || section.name,
      description,
      inLanguage: isPolish ? 'pl-PL' : currentLang,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
      url: canonicalUrl,
      author: {
        '@type': 'Person',
        name: 'Widoki na Raj / eMBiK365',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Widoki na Raj / Views of Paradise (WNR365)',
        url: PL_ORIGIN,
      },
      isPartOf: {
        '@type': 'CreativeWorkSeries',
        name: isPolish ? 'Widoki na Raj (WnR365)' : 'Views of Paradise (WNR365)',
      },
      keywords: isPolish
        ? 'widoki na raj, eseje filozoficzne, refleksje o życiu, aforyzmy, wnr365, embik, trynity, noweRHZ'
        : 'views of paradise, philosophical essays, reflections on life, aphorisms, wnr365, embik, trynity, newerhz',
    };
    scriptEl.textContent = JSON.stringify(articleSchema);
  } else if (scriptEl) {
    scriptEl.remove();
  }
}
