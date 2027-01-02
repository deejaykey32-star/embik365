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
  '/langusta-plan': {
    plTitle: 'Langusta Plan — Słowo i Langusta • 9 planów czytania Biblii | Widoki na Raj',
    plDesc: '9 planów czytania Pisma Świętego z nagraniami o. Adama Szustaka OP, synchronizowaną transkrypcją z podziałem na rozdział i komentarz oraz zapisem w Cloudflare D1.',
    enTitle: 'Langusta Plan — Bible Reading Plans & Synchronized Audio | Views of Paradise',
    enDesc: 'Structured Bible reading plans with synchronized audio, chapter and commentary transcript blocks, and Cloudflare D1 progress tracking.',
  },
  '/biblia365plan': {
    plTitle: 'Biblia 365 Plan — Roczny plan czytania Pisma Świętego z lektorem AI | Widoki na Raj',
    plDesc: 'Kompleksowy plan lektury Biblii dzień po dniu z komentarzem hebrajsko-greckim, kontekstem historycznym i lektorem AI.',
    enTitle: 'Biblia 365 Plan — Annual Scripture Reading Plan with AI Narrator | Views of Paradise',
    enDesc: 'Comprehensive daily Bible reading plan with Hebrew-Greek commentary, historical context, and AI narration.',
  },
  '/szlaki-biblijne': {
    plTitle: 'Szlaki Biblijne — Atlasy, makiety 3D i studium Pisma Świętego | Widoki na Raj',
    plDesc: '11 modułów i 100 opracowań: Ziemia Obiecana, Mojżesz i Jozue, Śladami Jezusa, 20 map historii zbawienia, 12 makiet 3D i encyklopedia biblijna.',
    enTitle: 'Biblical Trails — Interactive Atlases, 3D Models & Scripture Study | Views of Paradise',
    enDesc: '11 interactive study modules with biblical maps, 3D models, genealogies, encyclopedia, and Gospel synopsis.',
  },
  '/polecane': {
    plTitle: 'Polecane — Kaznodzieje, bibliści, teolodzy i komentarze do KKK | Widoki na Raj',
    plDesc: '24 polecanych autorów i ośrodków: Biblia, Katechizm Kościoła Katolickiego (KKK), patrystyka, tomizm oraz nauka i wiara — o. Adam Szustak, o. Remi Recław, dr Marcin Majewski, ks. Grzegorz Strzelczyk, ks. Marek Starowieyski, ks. Michał Heller, prof. Krzysztof Meissner, Instytut Tomistyczny, Opactwo w Tyńcu i inni.',
    enTitle: 'Recommended — Polish Preachers, Biblical Scholars, KKK & Theologians | Views of Paradise',
    enDesc: 'Curated directory of 24 Polish preachers, biblical scholars, Catechism (KKK) commentators, patristic scholars, theologians, and science-and-faith thinkers.',
  },
  '/liturgia-online': {
    plTitle: 'Liturgia Online — Transmisje Mszy Świętych i nabożeństw na żywo | Widoki na Raj',
    plDesc: 'Zweryfikowany katalog transmisji Mszy Świętych online oraz 6 kategorii nabożeństw na żywo (Adoracja 24/7, Koronka, Różaniec, Apel Jasnogórski).',
    enTitle: 'Online Liturgy — Live Holy Mass & Devotions Directory | Views of Paradise',
    enDesc: 'Verified directory of live Holy Mass broadcasts and 24/7 online devotions.',
  },
  '/spowiedz': {
    plTitle: 'Spowiedź — Szyfrowany Rachunek Sumienia (AES-256) i przygotowanie | Widoki na Raj',
    plDesc: 'Prywatny, lokalnie szyfrowany rachunek sumienia (AES-256) w oparciu o KKK i nauczanie Kościoła z darmowym lektorem TTS.',
    enTitle: 'Confession — Local AES-256 Encrypted Examination of Conscience | Views of Paradise',
    enDesc: 'Private locally encrypted examination of conscience based on the Catechism with built-in TTS audio.',
  },
  '/pompejanka': {
    plTitle: 'Pompejanka — 54-dniowa Nowenna Pompejańska z kalendarzem postępów | Widoki na Raj',
    plDesc: 'Pełny przewodnik po 54-dniowej Nowennie Pompejańskiej (27 dni błagalnej i 27 dni dziękczynnej), wszystkie części Różańca i Tajemnice Ciszy 33 min.',
    enTitle: 'Pompeii Novena — 54-Day Rosary Guide & Progress Tracker | Views of Paradise',
    enDesc: 'Complete 54-day Pompeii Novena prayer guide with all Rosary mysteries, 33-minute Silence contemplation, and progress tracking.',
  },
  '/swiatynia': {
    plTitle: 'Świątynia 3D — Makiety Świątyni Salomona i Nowego Jeruzalem | Widoki na Raj',
    plDesc: 'Interaktywne makiety 2D i 3D Świątyni Salomona oraz Nowego Jeruzalem z analizą wymiarów biblijnych i rzutów.',
    enTitle: 'Temple 3D — Solomon Temple & New Jerusalem Interactive Models | Views of Paradise',
    enDesc: 'Interactive 2D/3D architectural models of Solomon Temple and the New Jerusalem with biblical dimensions.',
  },
  '/widoki': {
    plTitle: 'Widoki Peligrim365 — Droga przez Słowo na 365 dni | Widoki na Raj',
    plDesc: '365 dni pielgrzymowania od jutrzni do komplety z filmem dnia, mapą i biblioteką materiałów.',
    enTitle: 'Widoki Peligrim365 — 365-Day Word & Pilgrimage Rhythm | Views of Paradise',
    enDesc: '365-day pilgrimage rhythm from morning to night prayer with daily reflection videos and maps.',
  },
  '/portal-embik365': {
    plTitle: 'Portal eMBiK365 — Przestrzeń Spotkania i Siedem Barw Misji | Widoki na Raj',
    plDesc: 'Manifest Przestrzeni Spotkania, Siedem Barw Misji i architektura Privacy by Design zgodna z RODO.',
    enTitle: 'eMBiK365 Portal — Space of Encounter & Privacy by Design | Views of Paradise',
    enDesc: 'The Seven Colors of Mission manifesto and GDPR-first Privacy by Design community architecture.',
  },
  '/alexplayer': {
    plTitle: 'Widoki & Alex Player — Muzyka i nagrania YouTube z tekstem | Widoki na Raj',
    plDesc: 'Odtwarzacz nagrań muzycznych, pieśni i materiałów YouTube z zsynchronizowanym tekstem.',
    enTitle: 'Widoki & Alex Player — Music & Synchronized Lyrics Player | Views of Paradise',
    enDesc: 'Music and video player with synchronized lyrics from the Views of Paradise ecosystem.',
  },
  '/bio365': {
    plTitle: 'Bio365 — Świadectwo i biografia w cyklu 365 dni (Flipbook) | Widoki na Raj',
    plDesc: 'Autorskie świadectwo i wspomnienia w 365-dniowym formacie książki flipbook z lektorem AI.',
    enTitle: 'Bio365 — 365-Day Testimony & Biography Flipbook | Views of Paradise',
    enDesc: 'Personal testimony and reflections presented as an interactive 365-day flipbook with AI narration.',
  },
  '/ustawienia': {
    plTitle: 'Ustawienia, Powiększenie Czcionki i Instalacja Aplikacji PWA | Widoki na Raj',
    plDesc: 'Dostosuj motyw, rozmiar czcionki, głos lektora AI oraz zainstaluj aplikację Droga365 (PWA, Android APK, iOS).',
    enTitle: 'Settings, Font Size & App Installation (PWA / Android / iOS) | Views of Paradise',
    enDesc: 'Configure theme, global font size, AI narrator voice, offline cache, and install Droga365.',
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
  if (!newHeaders.has('X-Content-Type-Options')) {
    newHeaders.set('X-Content-Type-Options', 'nosniff');
  }
  if (!newHeaders.has('Referrer-Policy')) {
    newHeaders.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  }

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
