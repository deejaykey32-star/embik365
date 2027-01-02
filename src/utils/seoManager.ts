import { CycleDate, SectionEntry, SectionId, SectionMeta } from '../types';

const PL_ORIGIN = 'https://widokinaraj.pl';
const EN_ORIGIN = 'https://viewsofparadise.pl';

const SECTION_PATH_MAP: Partial<Record<SectionId, string>> = {
  info365: '/',
  wnr365: '/wnr365',
  wnr366: '/wnr365',
  rhz365: '/rhz365',
  nowyRHZ: '/nowyrhz',
  pompejanka: '/pompejanka',
  biblia365: '/biblia365',
  biblia365plan: '/biblia365plan',
  langusta_plan: '/langusta-plan',
  szlaki_biblijne: '/szlaki-biblijne',
  polecane_slowo: '/polecane',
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

const SECTION_KEYWORDS_MAP: Partial<Record<SectionId, string>> = {
  info365: 'widoki na raj, views of paradise, wnr365, droga365, embik365, eseje filozoficzne, biblia365, różaniec, liturgia online, mszał rzymski, spowiedź, peligrim365, świątynia 3d, histada, radio 24/7',
  wnr365: 'widoki na raj, wnr365, eseje filozoficzne, refleksje o życiu, aforyzmy, rozważania duchowe, sens życia, blog chrześcijański, filozofia codzienności',
  rhz365: 'rhz365, różaniec historii zbawienia, modlitwa różańcowa, 175 tajemnic, kontemplacja, historia zbawienia',
  nowyRHZ: 'nowyrhz365, nowy różaniec historii zbawienia, 365 dni modlitwy, dopowiedzenia po słowie Jezus, modlitwa z lektorem',
  pompejanka: 'pompejanka, nowenna pompejańska, 54 dni modlitwy, 27 dni błagalnej, 27 dni dziękczynnej, modlitwa nie do odparcia, rosa-pomp',
  biblia365: 'biblia365, pismo święte, apokryfy, czytania biblijne na dziś, słowo boże 365 dni',
  biblia365plan: 'plan czytania biblii, biblia365plan, komentarz hebrajski grecki aramejski, lektor ai biblii, kontekst biblijny',
  langusta_plan: 'langusta plan, słowo i langusta, plan czytania biblii, o. adam szustak op, langusta na palmie, 4 tory równoległe, rekolekcje, langusta.pages.dev',
  szlaki_biblijne: 'szlaki biblijne, biblia 365, atlas biblijny, ziemia obiecana, mojżesz i jozue, śladami jezusa, mapy biblijne, makiety 3d, encyklopedia biblijna, drzewa genealogiczne, synopsa ewangelii, dwa testamenty',
  polecane_slowo: 'polecane kaznodzieje, bibliści, teologia katolicka, katechizm kościoła katolickiego, kkk komentarz, adam szustak, langusta na palmie, remigiusz recław, mocni w duchu, marcin majewski, wojciech węgrzyniak, waldemar chrostowski, mariusz rosik, grzegorz strzelczyk, marek starowieyski, józef naumowicz, michał heller, copernicus center, krzysztof meissner, instytut tomistyczny, suma teologiczna, opactwo w tyńcu, patrystyka, apologetyka, tomasz nowak, krzysztof porosło, krzysztof wons, michał legan, grzegorz ryś, jacek salij',
  liturgia: 'liturgia online, transmisje mszy świętych online, msza święta na żywo, harmonogram mszy, transmisje diecezje polska, liturgia-biq',
  msza: 'msza święta, mszał rzymski, lekcjonarz, czytania mszalne na dziś, kalendarz liturgiczny, liturgia słowa',
  spowiedz: 'spowiedź święta, rachunek sumienia online, przygotowanie do spowiedzi, szyfrowany rachunek sumienia aes-256, kkk',
  peligrim365: 'peligrim365, całoroczna pielgrzymka piesza, pielgrzymka cyfrowa, mapa aon, via trinitatis, ww trinity, nawigacja 3d, szlak pielgrzymi',
  widoki_peligrim: 'widoki peligrim365, droga przez słowo, 365 dni pielgrzymowania, od jutrzni do komplety, filmy dnia, widoki.pages.dev',
  swiatynia: 'świątynia salomona 3d, nowe jeruzalem 3d, makiety biblijne 2d 3d, rzuty i przekroje świątyni, wymiary biblijne, temple365',
  pieklo_niebo: 'piekło niebo origami a4, kreator origami 3d, wizytówka 85x55, optyka cmyk rgba ryba, wydruk pdf origami',
  histada: 'histada, histada 1.0, histada 2.0, trylogia gier historycznych, gra filozoficzna chrześcijańska, dzieje i historia',
  portal_embik365: 'portal embik365, przestrzeń spotkania, misja barw i kolorów, privacy by design, rodo portal społecznościowy bez kont, siedem barw',
  ksiazki_amazon: 'książki widoki na raj, amazon.pl, tom 1 zima, rhz książka, druk i ebook, literatura duchowa',
  radio: 'radio katolickie 24/7, radio widoki na raj, lektor ai, modlitwa audio, biblia audio, słuchowiska duchowe',
  alexplayer: 'widoki alex player, muzyka chrześcijańska youtube, karaoke z tekstem, kanał widokinaraj',
  ebook_wnr: 'ebook wnr365, flipbook widoki na raj, książka online z przewracanymi kartkami',
  ebook_rhz: 'ebook rhz365, modlitewnik różańcowy flipbook, różaniec historii zbawienia pdf',
  ebook_nowyrhz: 'ebook nowyrhz365, nowy modlitewnik różańcowy flipbook, 365 dni modlitwy',
  ebook_biblia: 'ebook biblia365, księga słowa i apokryfów flipbook, pismo święte online',
  bio365: 'bio365, biografia flipbook, świadectwo małżeńskie, wspomnienia 365 dni',
  grafika: 'materiały i ilustracje, galeria zasobów, grafiki widoki na raj, kody qr',
  wideo: 'generator wideo youtube, mp4 1080p, napisy karaoke, lektor ai wideo',
  ustawienia: 'ustawienia droga365, instalacja pwa, aplikacja android apk, ios, tryb ciemny'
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

  const sectionKeywords = SECTION_KEYWORDS_MAP[section.id] || SECTION_KEYWORDS_MAP.info365 || '';

  document.title = title;
  upsertMeta('name', 'description', description);
  if (sectionKeywords) upsertMeta('name', 'keywords', sectionKeywords);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:type', isHome ? 'website' : 'article');
  upsertMeta('property', 'og:locale', isPolish ? 'pl_PL' : 'en_US');
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);

  // 5. Dynamiczny JSON-LD (BreadcrumbList + WebPage / BlogPosting / Article) dla Google, Bing i AI Search
  const dynamicScriptId = 'wnr365-dynamic-jsonld';
  let scriptEl = document.getElementById(dynamicScriptId) as HTMLScriptElement | null;
  if (!isHome) {
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = dynamicScriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    const homeOrigin = isPolish && !isEnDomain ? PL_ORIGIN : EN_ORIGIN;
    const breadcrumbSchema = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: isPolish ? 'Widoki na Raj (Start)' : 'Views of Paradise (Home)',
          item: `${homeOrigin}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: section.name,
          item: canonicalUrl,
        },
      ],
    };
    const pageSchema = entry?.content
      ? {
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
          keywords: sectionKeywords,
        }
      : {
          '@type': 'WebPage',
          name: title,
          description,
          url: canonicalUrl,
          inLanguage: isPolish ? 'pl-PL' : currentLang,
          keywords: sectionKeywords,
          isPartOf: {
            '@type': 'WebSite',
            '@id': 'https://widokinaraj.pl/#website',
          },
        };
    scriptEl.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [breadcrumbSchema, pageSchema],
    });
  } else if (scriptEl) {
    scriptEl.remove();
  }
}
