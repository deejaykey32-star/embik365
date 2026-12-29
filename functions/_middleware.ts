interface RouteMeta {
  plTitle: string;
  plDesc: string;
  enTitle: string;
  enDesc: string;
}

const ROUTE_META: Record<string, RouteMeta> = {
  '/': {
    plTitle: 'Widoki na Raj (WnR365) — Eseje filozoficzne, refleksje o życiu, aforyzmy i ekosystem eMBiK',
    plDesc: 'Widoki na Raj (widokinaraj.pl / WNR365) — niezależny projekt literacki i multimedialny: 365 dni esejów filozoficznych, refleksji o życiu, aforyzmów, e-booków flipbook, RHZ365, noweRHZ, Trynity, eMBiK oraz radia 24/7.',
    enTitle: 'Views of Paradise (WNR365) — Philosophical Essays, Reflections on Life, Aphorisms & eMBiK',
    enDesc: 'Views of Paradise (viewsofparadise.pl / WNR365) — independent 365-day literary and multimedia platform featuring philosophical essays, life aphorisms, interactive flipbook e-books, Trynity, eMBiK, noweRHZ, and 24/7 AI radio.',
  },
  '/wnr365': {
    plTitle: 'WnR365 — 365 esejów filozoficznych, refleksji o życiu i aforyzmów | Widoki na Raj',
    plDesc: 'Roczny cykl 365 esejów filozoficznych, głębokich refleksji o codzienności, aforyzmów i rozważań egzystencjalnych na widokinaraj.pl.',
    enTitle: 'WnR365 — 365 Daily Philosophical Essays, Life Reflections & Aphorisms | Views of Paradise',
    enDesc: 'Annual 365-day series of philosophical essays, existential reflections on everyday life, and aphorisms at viewsofparadise.pl.',
  },
  '/rhz365': {
    plTitle: 'RHZ365 — Różaniec Historii Zbawienia (175 tajemnic / 365 dni) | Widoki na Raj',
    plDesc: 'Rozważania różańcowe w rocznym cyklu 365 dni i 175 tajemnic Historii Zbawienia z lektorem i modlitwą dzienną.',
    enTitle: 'RHZ365 — Rosary of Salvation History (175 Mysteries / 365 Days) | Views of Paradise',
    enDesc: 'Annual 365-day Rosary meditation cycle covering 175 mysteries of Salvation History at viewsofparadise.pl.',
  },
  '/nowyrhz': {
    plTitle: 'noweRHZ / nowyRHZ365 — Nowy Różaniec Historii Zbawienia (2 cykle) | Widoki na Raj',
    plDesc: 'Nowy Różaniec Historii Zbawienia w dwóch cyklach po 175 tajemnic — codzienne rozważania, audio i tekst.',
    enTitle: 'noweRHZ — New Rosary of Salvation History (2 × 175 Mysteries) | Views of Paradise',
    enDesc: 'New Rosary of Salvation History across two 175-mystery cycles with daily meditations and audio.',
  },
  '/biblia365': {
    plTitle: 'Biblia365 — Roczny plan lektury Pisma Świętego i Apokryfów | Widoki na Raj',
    plDesc: 'Codzienny plan czytania Biblii i Apokryfów na 365 dni roku z komentarzem i możliwością odsłuchu.',
    enTitle: 'Biblia365 — Annual 365-Day Scripture & Apocrypha Reading Plan | Views of Paradise',
    enDesc: 'Structured 365-day reading plan through Scripture and Apocrypha with daily passages and audio.',
  },
  '/ebook-wnr': {
    plTitle: 'ebook WnR365 — Księga esejów i aforyzmów (Flipbook online) | Widoki na Raj',
    plDesc: 'Czytaj za darmo online interaktywny e-book flipbook Widoki na Raj (WnR365) — eseje filozoficzne i aforyzmy.',
    enTitle: 'ebook WnR365 — Philosophical Essays & Aphorisms Interactive Flipbook | Views of Paradise',
    enDesc: 'Read the Views of Paradise (WnR365) philosophical essays and aphorisms book online for free in interactive flipbook format.',
  },
  '/ebook-rhz': {
    plTitle: 'ebook RHZ365 — Modlitewnik Flipbook online | Widoki na Raj',
    plDesc: 'Interaktywny modlitewnik Różańca Historii Zbawienia (RHZ365) do bezpłatnego czytania online.',
    enTitle: 'ebook RHZ365 — Rosary of Salvation History Flipbook | Views of Paradise',
    enDesc: 'Interactive online flipbook edition of the RHZ365 Rosary of Salvation History prayer book.',
  },
  '/ebook-nowyrhz': {
    plTitle: 'ebook NowyRHZ365 — Nowy Modlitewnik Flipbook online | Widoki na Raj',
    plDesc: 'Bezpłatny e-book flipbook Nowego Różańca Historii Zbawienia (noweRHZ).',
    enTitle: 'ebook NowyRHZ365 — New Rosary Flipbook Online | Views of Paradise',
    enDesc: 'Free interactive flipbook edition of the New Rosary of Salvation History (noweRHZ).',
  },
  '/ebook-biblia': {
    plTitle: 'ebook Biblia365 — Księga Słowa Flipbook online | Widoki na Raj',
    plDesc: 'Interaktywna księga lektury rocznej Biblia365 w wygodnym formacie flipbook.',
    enTitle: 'ebook Biblia365 — Book of the Word Interactive Flipbook | Views of Paradise',
    enDesc: 'Interactive online flipbook edition of the Biblia365 annual Scripture reading guide.',
  },
  '/peligrim365': {
    plTitle: 'Peligrim365 & Trynity — Całoroczna pielgrzymka, Mapa AON, WW Trinity, Nav 3D',
    plDesc: 'Projekt pielgrzymkowy Peligrim365 i Trynity: całoroczna pielgrzymka piesza i cyfrowa, Mapa AON, Via Air, WW Trinity i nawigacja 3D.',
    enTitle: 'Peligrim365 & Trynity — Year-Round Pilgrimage, AON Map, WW Trinity & Nav 3D',
    enDesc: 'Peligrim365 and Trynity pilgrimage project featuring digital and walking routes, AON Map, Via Air, WW Trinity, and 3D navigation.',
  },
  '/msza': {
    plTitle: 'Msza — Mszał Rzymski i Lekcjonarz online | Widoki na Raj',
    plDesc: 'Codzienne czytania mszalne, Lekcjonarz i Mszał Rzymski w ramach ekosystemu Droga365 / Widoki na Raj.',
    enTitle: 'Msza — Roman Missal & Daily Lectionary | Views of Paradise',
    enDesc: 'Daily liturgical readings, Roman Missal, and Lectionary within the Views of Paradise / Droga365 platform.',
  },
  '/pieklo-niebo': {
    plTitle: 'Piekło – Niebo — Kreator Origami A4 (CMYK, RGBA, symbolika światła)',
    plDesc: 'Interaktywny kreator origami A4 Piekło – Niebo łączący symbolikę światła, barw CMYK/RGBA i refleksję filozoficzną.',
    enTitle: 'Hell – Heaven (Piekło – Niebo) — A4 Origami Creator & Light Symbolism',
    enDesc: 'Interactive A4 origami creator exploring CMYK/RGBA color symbolism, light, darkness, and philosophical reflection.',
  },
  '/ksiazki': {
    plTitle: 'Książki: Widoki na Raj — Seria 7 publikacji na Amazon.pl | WnR365',
    plDesc: 'Odkryj serię 7 drukowanych i elektronicznych książek Widoki na Raj dostępnych na Amazon.pl.',
    enTitle: 'Books: Views of Paradise — 7-Book Literary Series on Amazon | WNR365',
    enDesc: 'Explore the 7-book print and digital literary series of Views of Paradise (Widoki na Raj) on Amazon.',
  },
  '/radio': {
    plTitle: 'Radio 24/7 — 4 stacje audio z lektorem AI | Widoki na Raj',
    plDesc: 'Słuchaj całodobowego radia internetowego 24/7: 4 tematyczne stacje z esejami, aforyzmami, różańcem i Biblią.',
    enTitle: 'Radio 24/7 — 4 AI-Narrated Audio Stations | Views of Paradise',
    enDesc: 'Listen to 4 continuous 24/7 online audio stations featuring philosophical essays, aphorisms, Rosary meditations, and Scripture.',
  },
  '/wideo': {
    plTitle: 'Wideo — Nagrania i kanał YouTube @widokinaraj | Widoki na Raj',
    plDesc: 'Filmy, nagrania refleksyjne, modlitwy i materiały multimedialne projektu Widoki na Raj.',
    enTitle: 'Video — Multimedia & YouTube Channel @widokinaraj | Views of Paradise',
    enDesc: 'Reflective videos, audio-visual essays, and multimedia productions from Views of Paradise.',
  },
  '/histada': {
    plTitle: 'Histada — Trylogia gier dla poszukujących prawdy | Widoki na Raj',
    plDesc: 'Histada — autorska trylogia gier refleksyjnych i fabularnych dla poszukujących prawdy i sensu.',
    enTitle: 'Histada — Trilogy of Games for Truth Seekers | Views of Paradise',
    enDesc: 'Histada — an original trilogy of reflective story-driven games for seekers of truth and meaning.',
  },
  '/grafika': {
    plTitle: 'Grafika i modele 3D — Klepsydra 3D, Piramidy, Sieć | Widoki na Raj',
    plDesc: 'Interaktywne wizualizacje 3D, klepsydra czasu, podwójna piramida, sieć pojęć i grafiki symboliczne.',
    enTitle: 'Visual Art & Interactive 3D Models — Hourglass, Pyramids & Network | Views of Paradise',
    enDesc: 'Interactive 3D visualizations, hourglass simulations, double pyramid models, and symbolic artwork.',
  },
};

export const onRequest: PagesFunction = async (context) => {
  const url = new URL(context.request.url);
  const hostname = url.hostname.toLowerCase();
  const pathname = url.pathname.replace(/\/+$/, '') || '/';

  // 1. Kanonizacja domen głównych: www -> apex (301)
  if (hostname === 'www.widokinaraj.pl') {
    const targetUrl = new URL(context.request.url);
    targetUrl.hostname = 'widokinaraj.pl';
    targetUrl.protocol = 'https:';
    targetUrl.port = '';
    return Response.redirect(targetUrl.toString(), 301);
  }
  if (hostname === 'www.viewsofparadise.pl') {
    const targetUrl = new URL(context.request.url);
    targetUrl.hostname = 'viewsofparadise.pl';
    targetUrl.protocol = 'https:';
    targetUrl.port = '';
    return Response.redirect(targetUrl.toString(), 301);
  }

  // 2. Obsługa zapytań CORS preflight
  if (context.request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': '*',
        'Access-Control-Max-Age': '86400',
      },
    });
  }

  // 2b. Ochrona /assets/* przed zatruciem cache odpowiedzią SPA fallback (text/html)
  if (url.pathname.startsWith('/assets/')) {
    const assetRes = await context.next();
    const assetCt = (assetRes.headers.get('content-type') || '').toLowerCase();
    if (!assetRes.ok || assetCt.includes('text/html')) {
      return new Response('Asset not found', {
        status: 404,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-store, no-cache, must-revalidate',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }
    const assetHeaders = new Headers(assetRes.headers);
    assetHeaders.set('Access-Control-Allow-Origin', '*');
    assetHeaders.set('Cache-Control', 'public, max-age=31536000, immutable');
    return new Response(assetRes.body, {
      status: assetRes.status,
      statusText: assetRes.statusText,
      headers: assetHeaders,
    });
  }

  // 3. Wykonanie dalszych funkcji / pobranie zasobu statycznego
  const response = await context.next();
  const newHeaders = new Headers(response.headers);

  newHeaders.set('Access-Control-Allow-Origin', '*');
  newHeaders.set('Access-Control-Allow-Methods', 'GET, HEAD, POST, PATCH, DELETE, OPTIONS');

  const isEnDomain = hostname === 'viewsofparadise.pl';
  const isCanonicalDomain = hostname === 'widokinaraj.pl' || isEnDomain;
  const canonicalOrigin = isEnDomain ? 'https://viewsofparadise.pl' : 'https://widokinaraj.pl';

  // 4. Ochrona przed duplikacją treści (SEO/GEO):
  //    Subdomeny techniczne *.pages.dev ZAWSZE otrzymują X-Robots-Tag: noindex, nofollow,
  //    aby wyszukiwarki i boty AI indeksowały wyłącznie widokinaraj.pl i viewsofparadise.pl.
  if (hostname.endsWith('.pages.dev')) {
    newHeaders.set('X-Robots-Tag', 'noindex, nofollow');
  }

  // 5. Host-aware sitemap.xml (zgodność ze standardem Google/Bing — w <loc> tylko bieżąca domena,
  //    przy zachowaniu wielojęzycznych xhtml:link hreflang do obu domen).
  if (pathname === '/sitemap.xml' && isCanonicalDomain && response.ok) {
    const xml = await response.text();
    const otherOrigin = isEnDomain ? 'https://widokinaraj.pl' : 'https://viewsofparadise.pl';
    const filteredXml = xml.replace(
      /\s*<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g,
      (block, loc: string) => (loc.startsWith(otherOrigin) ? '' : block)
    );
    newHeaders.set('Content-Type', 'application/xml; charset=utf-8');
    newHeaders.delete('Content-Length');
    return new Response(filteredXml, {
      status: response.status,
      statusText: response.statusText,
      headers: newHeaders,
    });
  }

  // 6. Edge SSR meta/canonical/OG rewriting dla HTML (Googlebot, Bingbot, boty AI bez JS i social media)
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('text/html') && isCanonicalDomain) {
    newHeaders.append('Link', `<${canonicalOrigin}/llms.txt>; rel="alternate"; type="text/markdown"`);

    const routeMeta = ROUTE_META[pathname] || ROUTE_META['/'];
    const urlLang = (url.searchParams.get('lang') || '').toLowerCase();
    const activeLang = urlLang || (isEnDomain ? 'en' : 'pl');
    const htmlLang = activeLang === 'pl' ? 'pl-PL' : activeLang;
    const title = isEnDomain ? routeMeta.enTitle : routeMeta.plTitle;
    const desc = isEnDomain ? routeMeta.enDesc : routeMeta.plDesc;
    const canonicalUrl = `${canonicalOrigin}${pathname === '/' ? '/' : pathname}`;
    const ogLocale = isEnDomain ? 'en_US' : 'pl_PL';
    const ogImage = `${canonicalOrigin}/img/icon-512.png`;

    const RewriterCtor = (globalThis as unknown as { HTMLRewriter?: new () => HTMLRewriter }).HTMLRewriter;
    if (RewriterCtor) {
      const baseResponse = new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders,
      });

      return new RewriterCtor()
        .on('html', {
          element(el) {
            el.setAttribute('lang', htmlLang);
          },
        })
        .on('title', {
          element(el) {
            el.setInnerContent(title);
          },
        })
        .on('meta[name="description"]', {
          element(el) {
            el.setAttribute('content', desc);
          },
        })
        .on('link[rel="canonical"]', {
          element(el) {
            el.setAttribute('href', canonicalUrl);
          },
        })
        .on('meta[property="og:title"]', {
          element(el) {
            el.setAttribute('content', title);
          },
        })
        .on('meta[property="og:description"]', {
          element(el) {
            el.setAttribute('content', desc);
          },
        })
        .on('meta[property="og:url"]', {
          element(el) {
            el.setAttribute('content', canonicalUrl);
          },
        })
        .on('meta[property="og:locale"]', {
          element(el) {
            el.setAttribute('content', ogLocale);
          },
        })
        .on('meta[property="og:image"]', {
          element(el) {
            el.setAttribute('content', ogImage);
          },
        })
        .on('meta[name="twitter:title"]', {
          element(el) {
            el.setAttribute('content', title);
          },
        })
        .on('meta[name="twitter:description"]', {
          element(el) {
            el.setAttribute('content', desc);
          },
        })
        .on('meta[name="twitter:image"]', {
          element(el) {
            el.setAttribute('content', ogImage);
          },
        })
        .transform(baseResponse);
    }
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: newHeaders,
  });
};
