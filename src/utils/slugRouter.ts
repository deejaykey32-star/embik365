import { SectionId, CycleDate } from '../types';
import { CYCLE_DAYS, POLISH_MONTHS, getCycleDateByDayNumber, getCycleDate, getTodayCycleDate } from './dateCycle';

/**
 * Remove Polish diacritics and normalize text for URL slugs.
 */
export function removeDiacritics(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/ą/g, 'a')
    .replace(/ć/g, 'c')
    .replace(/ę/g, 'e')
    .replace(/ł/g, 'l')
    .replace(/ń/g, 'n')
    .replace(/ó/g, 'o')
    .replace(/ś/g, 's')
    .replace(/ź/g, 'z')
    .replace(/ż/g, 'z')
    .replace(/[^a-z0-9_-]/g, '-');
}

/**
 * Map month names to month number (1-12)
 */
const MONTH_SLUG_MAP: Record<string, number> = {
  'stycznia': 1, 'styczen': 1, 'january': 1, 'jan': 1, '01': 1, '1': 1,
  'lutego': 2, 'luty': 2, 'february': 2, 'feb': 2, '02': 2, '2': 2,
  'marca': 3, 'marzec': 3, 'march': 3, 'mar': 3, '03': 3, '3': 3,
  'kwietnia': 4, 'kwiecien': 4, 'april': 4, 'apr': 4, '04': 4, '4': 4,
  'maja': 5, 'maj': 5, 'may': 5, '05': 5, '5': 5,
  'czerwca': 6, 'czerwiec': 6, 'june': 6, 'jun': 6, '06': 6, '6': 6,
  'lipca': 7, 'lipiec': 7, 'july': 7, 'jul': 7, '07': 7, '7': 7,
  'sierpnia': 8, 'sierpien': 8, 'august': 8, 'aug': 8, '08': 8, '8': 8,
  'wrzesnia': 9, 'wrzesien': 9, 'september': 9, 'sep': 9, '09': 9, '9': 9,
  'pazdziernika': 10, 'pazdziernik': 10, 'october': 10, 'oct': 10, '10': 10,
  'listopada': 11, 'listopad': 11, 'november': 11, 'nov': 11, '11': 11,
  'grudnia': 12, 'grudzien': 12, 'december': 12, 'dec': 12, '12': 12
};

/**
 * Map of aliases to valid SectionId
 */
const SECTION_SLUG_MAP: Record<string, SectionId> = {
  'info365': 'info365',
  'info': 'info365',
  'wstep': 'info365',
  'przewodnik': 'info365',
  'home': 'info365',

  'wnr365': 'wnr365',
  'wnr': 'wnr365',
  'w': 'wnr365',
  'wnr366': 'wnr365',
  'widoki-na-raj': 'wnr365',
  'widokinaraj': 'wnr365',
  'blog': 'wnr365',

  'rhz365': 'rhz365',
  'rhz': 'rhz365',
  'rozaniec-historii-zbawienia': 'rhz365',
  'rozaniec': 'rhz365',
  'modlitwa': 'rhz365',

  'nowyrhz': 'nowyRHZ',
  'nowy-rhz': 'nowyRHZ',
  'nowy_rhz': 'nowyRHZ',
  'nowyrhz365': 'nowyRHZ',
  'nowy-rozaniec': 'nowyRHZ',
  'rhz-nowy': 'nowyRHZ',

  'biblia365': 'biblia365',
  'biblia': 'biblia365',
  'b': 'biblia365',
  'pismo-swiete': 'biblia365',
  'apokryfy': 'biblia365',

  'biblia365plan': 'biblia365plan',
  'biblia-plan': 'biblia365plan',
  'plan-biblii': 'biblia365plan',
  'plan-czytania': 'biblia365plan',
  'plan365': 'biblia365plan',

  'langusta_plan': 'langusta_plan',
  'langusta-plan': 'langusta_plan',
  'langustaplan': 'langusta_plan',
  'langusta': 'langusta_plan',
  'slowo-i-langusta': 'langusta_plan',

  'szlaki_biblijne': 'szlaki_biblijne',
  'szlaki-biblijne': 'szlaki_biblijne',
  'szlakibiblijne': 'szlaki_biblijne',
  'szlaki': 'szlaki_biblijne',
  'atlas-biblijny': 'szlaki_biblijne',
  'atlasy-biblijne': 'szlaki_biblijne',

  'polecane': 'polecane_slowo',
  'polecane-slowo': 'polecane_slowo',
  'polecane_slowo': 'polecane_slowo',
  'kaznodzieje': 'polecane_slowo',
  'biblisci': 'polecane_slowo',
  'teolodzy': 'polecane_slowo',

  'peligrim365': 'peligrim365',
  'peligrim-365': 'peligrim365',
  'pieligrim365': 'peligrim365',
  'pieligrim-365': 'peligrim365',
  'widoki_peligrim': 'widoki_peligrim',
  'widoki-peligrim': 'widoki_peligrim',
  'widokipeligrim': 'widoki_peligrim',
  'widoki': 'widoki_peligrim',
  'widoki-pages': 'widoki_peligrim',
  'droga-przez-slowo': 'widoki_peligrim',
  'via_air': 'peligrim365',
  'via-air': 'peligrim365',
  'viaair': 'peligrim365',
  'via-trinitatis': 'peligrim365',

  'ww_trinity': 'peligrim365',
  'ww-trinity': 'peligrim365',
  'wwtrinity': 'peligrim365',
  'ww': 'peligrim365',
  'worldwide-trinity': 'peligrim365',
  'trinity': 'peligrim365',
  'atlas-trinity': 'peligrim365',

  'ksiazki_amazon': 'ksiazki_amazon',
  'ksiazki-amazon': 'ksiazki_amazon',
  'ksiazkiamazon': 'ksiazki_amazon',
  'ksiazki': 'ksiazki_amazon',
  'amazon': 'ksiazki_amazon',
  'kup-ksiazki': 'ksiazki_amazon',
  'kupksiazki': 'ksiazki_amazon',
  'widoki-ksiazki': 'ksiazki_amazon',
  'ksiazki-widoki': 'ksiazki_amazon',
  'peligrim_nav': 'peligrim365',
  'peligrim-nav': 'peligrim365',
  'peligrimnav': 'peligrim365',
  'peligrim': 'peligrim365',
  'peigrim-nav': 'peligrim365',
  'peigrim_nav': 'peligrim365',
  'peigrimnav': 'peligrim365',
  'peigrim': 'peligrim365',
  'szlak-pielgrzyma': 'peligrim365',
  'szlakpielgrzyma': 'peligrim365',
  'nav': 'peligrim365',
  'msza': 'msza',
  'mszal': 'msza',
  'lekcjonarz': 'msza',
  'liturgia': 'liturgia',
  'liturgia-online': 'liturgia',
  'liturgiaonline': 'liturgia',
  'liturgia-biq': 'liturgia',
  'transmisje': 'liturgia',
  'msza-online': 'liturgia',
  'msze-online': 'liturgia',
  'spowiedz': 'spowiedz',
  'spowiedz-swieta': 'spowiedz',
  'rachunek-sumienia': 'spowiedz',
  'rachunek_sumienia': 'spowiedz',
  'rachuneksumienia': 'spowiedz',
  'pokuta': 'spowiedz',
  'rozaniec_tradycyjny': 'pompejanka',
  'rozaniec-tradycyjny': 'pompejanka',
  'rozaniectradycyjny': 'pompejanka',
  'rosa-pomp': 'pompejanka',
  'rosapomp': 'pompejanka',
  'rosarium': 'pompejanka',
  'pompejanska': 'pompejanka',
  'pompejanka': 'pompejanka',
  'nowenna': 'pompejanka',
  'nowenna-pompejanska': 'pompejanka',
  'pieklo_niebo': 'pieklo_niebo',
  'pieklo-niebo': 'pieklo_niebo',
  'piekloniebo': 'pieklo_niebo',
  'origami': 'pieklo_niebo',

  'swiatynia': 'swiatynia',
  'swiatynia365': 'swiatynia',
  'temple': 'swiatynia',
  'temple365': 'swiatynia',
  'jeruzalem': 'swiatynia',

  'portal_embik365': 'portal_embik365',
  'portal-embik365': 'portal_embik365',
  'portalembik365': 'portal_embik365',
  'portal': 'portal_embik365',
  'embik365': 'portal_embik365',
  'przestrzen-spotkania': 'portal_embik365',
  'viatrinitalis': 'peligrim365',
  'via': 'peligrim365',
  'marsz': 'peligrim365',

  'alexplayer': 'alexplayer',
  'alex-player': 'alexplayer',
  'widoki-alex-player': 'alexplayer',
  'widokialexplayer': 'alexplayer',
  'widoki-alex': 'alexplayer',
  'widokialex': 'alexplayer',
  'alex': 'alexplayer',
  'alex-i-dom': 'alexplayer',

  'mapa': 'peligrim365',
  'map': 'peligrim365',
  'pielgrzymka': 'peligrim365',
  'pielgrzymka-gwiazdzista': 'peligrim365',
  'orle-gniazda': 'peligrim365',
  'szlak': 'peligrim365',

  'histada': 'histada',
  'histada-v2': 'histada',
  'histada2': 'histada',
  'gra': 'histada',
  'gra-histada': 'histada',
  'histada-app': 'histada',

  'ebook_wnr': 'ebook_wnr',
  'ebook-wnr': 'ebook_wnr',
  'ebook-wnr365': 'ebook_wnr',
  'ksiega-wnr': 'ebook_wnr',

  'ebook_rhz': 'ebook_rhz',
  'ebook-rhz': 'ebook_rhz',
  'ebook-rhz365': 'ebook_rhz',
  'modlitewnik-rhz': 'ebook_rhz',

  'ebook_nowyrhz': 'ebook_nowyrhz',
  'ebook-nowyrhz': 'ebook_nowyrhz',
  'ebook-nowyrhz365': 'ebook_nowyrhz',
  'ebook-nowy-rhz': 'ebook_nowyrhz',
  'ebook-nowy-rhz365': 'ebook_nowyrhz',
  'modlitewnik-nowyrhz': 'ebook_nowyrhz',

  'ebook_biblia': 'ebook_biblia',
  'ebook-biblia': 'ebook_biblia',
  'ebook-biblia365': 'ebook_biblia',
  'ksiega-biblia': 'ebook_biblia',

  'bio365': 'bio365',
  'bio': 'bio365',
  'biografia': 'bio365',
  'ja-i-moja-zona': 'bio365',

  'radio': 'radio',
  'radio24': 'radio',
  'radio365': 'radio',
  'radio-internetowe': 'radio',
  'stacja': 'radio',

  'grafika': 'grafika',
  'media': 'grafika',
  'zasoby': 'grafika',
  'uploads': 'grafika',
  'galeria': 'grafika',
  'materialy': 'grafika',

  'wideo': 'wideo',
  'video': 'wideo',
  'mp4': 'wideo',
  'youtube': 'wideo',
  'generator': 'wideo',
  'generator-wideo': 'wideo',
  'studio-wideo': 'wideo',

  'ustawienia': 'ustawienia',
  'settings': 'ustawienia',
  'aplikacja': 'ustawienia',
  'app': 'ustawienia',
  'instalacja': 'ustawienia',
  'install': 'ustawienia',
  'apk': 'ustawienia',
  'pwa': 'ustawienia',
  'ipa': 'ustawienia'
};

/**
 * Convert a CycleDate to a clean readable URL slug e.g. "25-grudnia"
 */
export function getCanonicalDateSlug(date: CycleDate): string {
  const monthObj = POLISH_MONTHS.find(m => m.id === date.month);
  const rawMonthName = monthObj ? monthObj.nameGenitive : 'grudnia';
  const cleanMonthName = removeDiacritics(rawMonthName);
  return `${date.day}-${cleanMonthName}`;
}

/**
 * Parse any date slug format e.g. "25-grudnia", "13-wrzesnia", "dzien-1", "12-25", "25"
 */
export function parseDaySlug(slug: string): CycleDate | null {
  if (!slug) return null;
  const raw = slug.trim().toLowerCase();
  const clean = removeDiacritics(raw);

  // 1. "dzien-X", "day-X", "d-X", "dX"
  const dayNumMatch = clean.match(/^(?:dzien|day|d)[-_\s]*(\d{1,3})$/);
  if (dayNumMatch) {
    const num = parseInt(dayNumMatch[1], 10);
    if (num >= 1 && num <= 366) {
      return getCycleDateByDayNumber(num);
    }
  }

  // 2. DateKey format "MM-DD" e.g. "12-25" or "01-01"
  const dateKeyMatch = clean.match(/^(\d{1,2})[-_](\d{1,2})$/);
  if (dateKeyMatch) {
    const m = parseInt(dateKeyMatch[1], 10);
    const d = parseInt(dateKeyMatch[2], 10);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return getCycleDate(m, d);
    }
  }

  // 3. Named Polish format "DD-monthName" e.g. "25-grudnia", "13-wrzesnia"
  const namedMatch = clean.match(/^(\d{1,2})[-_]([a-z]+)$/);
  if (namedMatch) {
    const d = parseInt(namedMatch[1], 10);
    const monthStr = namedMatch[2];
    const monthNum = MONTH_SLUG_MAP[monthStr];
    if (monthNum && d >= 1 && d <= 31) {
      return getCycleDate(monthNum, d);
    }
  }

  // 4. Standalone number (day number 1..366)
  if (/^\d{1,3}$/.test(clean)) {
    const num = parseInt(clean, 10);
    if (num >= 1 && num <= 366) {
      return getCycleDateByDayNumber(num);
    }
  }

  return null;
}

/**
 * Parse section slug into SectionId
 */
export function parseSectionSlug(slug: string): SectionId | null {
  if (!slug) return null;
  const clean = removeDiacritics(slug);
  return SECTION_SLUG_MAP[clean] || null;
}

export interface ParsedRoute {
  sectionId: SectionId;
  date: CycleDate;
  subview?: 'kalendarz' | 'pobierz' | 'lektor' | 'admin' | 'kody-qr' | 'rozaniec' | 'pdf' | string;
  packageId?: string;
  pdfId?: string;
  flipbookPage?: number;
}

/**
 * Parses current window URL location (pathname, hash or query) into section, date & subview
 */
export function parseUrlRoute(): ParsedRoute {
  let pathStr = '';

  // 0. Check search params for paczka query parameter e.g. ?paczka=pkg_gemini_solar_system
  if (window.location.search) {
    const params = new URLSearchParams(window.location.search);
    const pkgParam = params.get('paczka') || params.get('pkg') || params.get('paczka-id');
    if (pkgParam) {
      return {
        sectionId: 'grafika',
        date: getTodayCycleDate(),
        subview: 'aistudio',
        packageId: pkgParam
      };
    }

    const sec = params.get('section') || params.get('s');
    const day = params.get('day') || params.get('date') || params.get('d');
    const sub = params.get('view') || params.get('v');
    const page = params.get('page') || params.get('p');
    const pdf = params.get('pdf');

    if (sec || day) {
      const sectionId = parseSectionSlug(sec || '') || 'info365';
      const date = parseDaySlug(day || '') || getTodayCycleDate();
      return {
        sectionId,
        date,
        subview: sub || undefined,
        pdfId: pdf || undefined,
        flipbookPage: page ? parseInt(page, 10) : undefined
      };
    }
  }

  // 1. Inspect hash for package routes e.g. #paczka/pkg_gemini_solar_system or #paczka-pkg_gemini_solar_system
  const rawHash = (window.location.hash || '').replace(/^#\/?/, '').trim();
  if (rawHash) {
    if (rawHash.startsWith('paczka/') || rawHash.startsWith('paczka-') || rawHash.startsWith('paczka=') || rawHash.startsWith('aistudio/')) {
      const pkgId = rawHash.replace(/^(?:paczka|aistudio|paczki)[/\-=]/i, '').trim();
      return {
        sectionId: 'grafika',
        date: getTodayCycleDate(),
        subview: 'aistudio',
        packageId: pkgId || undefined
      };
    } else if (rawHash.startsWith('pkg_')) {
      return {
        sectionId: 'grafika',
        date: getTodayCycleDate(),
        subview: 'aistudio',
        packageId: rawHash
      };
    }
  }
  
  // 2. Inspect pathname e.g. /wnr365/25-grudnia or /paczka/pkg_id
  if (window.location.pathname && window.location.pathname !== '/' && window.location.pathname !== '/index.html') {
    pathStr = window.location.pathname.replace(/^\//, '');
  }
  
  // 3. Fallback to hash route e.g. #/wnr365/25-grudnia
  if (!pathStr && window.location.hash) {
    pathStr = window.location.hash.replace(/^#\/?/, '');
  }

  const parts = pathStr.split('/').map(p => p.trim()).filter(Boolean);

  let sectionId: SectionId = 'info365';
  let date: CycleDate = getTodayCycleDate();
  let subview: string | undefined = undefined;
  let pdfId: string | undefined = undefined;
  let flipbookPage: number | undefined = undefined;

  if (parts.length > 0) {
    if (parts[0] === 'r') {
      const slug = parts[1] ? parts[1].toLowerCase() : '';
      if (slug === 'aistudio' || slug === 'ai-studio' || slug.includes('pkg_') || slug.includes('paczka')) {
        const pkgId = slug.startsWith('pkg_') ? parts[1] : undefined;
        return { sectionId: 'grafika', date: getTodayCycleDate(), subview: 'aistudio', packageId: pkgId };
      }
      const foundDate = parseDaySlug(slug);
      if (foundDate) {
        return { sectionId: 'rhz365', date: foundDate };
      }
      if (slug === 'wstep' || slug === 'intro' || slug === 'koronka') {
        return { sectionId: 'rhz365', date: getTodayCycleDate(), subview: slug };
      }
      const mappedSec = parseSectionSlug(slug);
      if (mappedSec) {
        return { sectionId: mappedSec, date: getTodayCycleDate() };
      }
      if (slug === 'grafika' || slug === 'media' || slug === 'zasoby' || slug === 'uploads' || slug === 'galeria' || slug === 'materialy') {
        return { sectionId: 'grafika', date: getTodayCycleDate(), subview: 'grafika' };
      }
      if (slug === 'kody-qr' || slug === 'qr') {
        return { sectionId: 'wnr365', date: getTodayCycleDate(), subview: 'kody-qr' };
      }
      if (slug === 'klepsydra' || slug === 'symulacja') {
        if (typeof window !== 'undefined') {
          window.location.replace('/klepsydra');
        }
        return { sectionId: 'info365', date: getTodayCycleDate() };
      }
      if (slug === 'klepsydra3d' || slug === 'klepsydra3D') {
        if (typeof window !== 'undefined') {
          window.location.replace('/klepsydra3D');
        }
        return { sectionId: 'info365', date: getTodayCycleDate() };
      }
      if (slug === 'piramidy' || slug === 'piramidy3d' || slug === 'piramidy3D') {
        if (typeof window !== 'undefined') {
          window.location.replace('/piramidy3D');
        }
        return { sectionId: 'info365', date: getTodayCycleDate() };
      }
      if (slug === 'model-8' || slug === 'model8' || slug === 'model-3d-8') {
        if (typeof window !== 'undefined') {
          window.location.replace('/model-8');
        }
        return { sectionId: 'info365', date: getTodayCycleDate() };
      }
      if (slug === 'siec') {
        if (typeof window !== 'undefined') {
          window.location.replace('/siec');
        }
        return { sectionId: 'info365', date: getTodayCycleDate() };
      }
      if (slug === 'mapa-aon') {
        if (typeof window !== 'undefined') {
          window.location.href = 'https://mapa-aon.pages.dev';
        }
        return { sectionId: 'mapa', date: getTodayCycleDate() };
      }
      if (slug === 'histada' || slug === 'gra' || slug === 'gra-histada' || slug === 'histada-app') {
        return { sectionId: 'histada', date: getTodayCycleDate() };
      }
      return { sectionId: 'rhz365', date: getTodayCycleDate() };
    }

    if (parts[0] === 'klepsydra') {
      if (typeof window !== 'undefined') {
        window.location.replace('/klepsydra/index.html');
      }
      return { sectionId: 'info365', date: getTodayCycleDate() };
    }

    if (parts[0] === 'klepsydra3d' || parts[0] === 'klepsydra3D') {
      if (typeof window !== 'undefined') {
        window.location.replace('/klepsydra3D');
      }
      return { sectionId: 'info365', date: getTodayCycleDate() };
    }

    if (parts[0] === 'piramidy' || parts[0] === 'piramidy3d' || parts[0] === 'piramidy3D') {
      if (typeof window !== 'undefined') {
        window.location.replace('/piramidy3D');
      }
      return { sectionId: 'info365', date: getTodayCycleDate() };
    }

    if (parts[0] === 'model-8' || parts[0] === 'model8' || parts[0] === 'model-3d-8') {
      if (typeof window !== 'undefined') {
        window.location.replace('/model-8');
      }
      return { sectionId: 'info365', date: getTodayCycleDate() };
    }

    if (parts[0] === 'siec') {
      if (typeof window !== 'undefined') {
        window.location.replace('/siec');
      }
      return { sectionId: 'info365', date: getTodayCycleDate() };
    }

    if (parts[0] === 'mapa-aon') {
      if (typeof window !== 'undefined') {
        window.location.href = 'https://mapa-aon.pages.dev';
      }
      return { sectionId: 'mapa', date: getTodayCycleDate() };
    }

    if (parts[0] === 'histada' || parts[0] === 'gra' || parts[0] === 'gra-histada' || parts[0] === 'histada-app') {
      return { sectionId: 'histada', date: getTodayCycleDate() };
    }

    if (parts[0] === 'nowyrhz' || parts[0] === 'nowy-rhz' || parts[0] === 'nowyrhz365' || parts[0] === 'nowy_rhz') {
      return { sectionId: 'nowyRHZ', date: getTodayCycleDate() };
    }

    if (parts[0] === 'radio' || parts[0] === 'radio-internetowe' || parts[0] === 'radio24') {
      return { sectionId: 'radio', date: getTodayCycleDate(), subview: parts[1] || undefined };
    }

    if (parts[0] === 'z' && parts[1]) {
      const zNum = parts[1].toLowerCase();
      const zMap: Record<string, string> = {
        '1': 'https://youtu.be/kFdLgWrUt10?si=MtS86vPE4ddts2Am',
        '2': 'https://youtu.be/u3HeJFrO1T0?si=O17L_9HqsYDcnMhM',
        '3': 'https://youtu.be/Tfk4P7T8fBI?si=cHR7r5WHtJNZeBxA',
        '4': 'https://youtu.be/VbcLWGoP1I4?si=QwQaHUpxyTGSP-c5',
        '5': 'https://youtu.be/JmKLT59cTIc?si=GQ35JNj00945b_ru',
        '6': 'https://youtu.be/ruqyxb6NLHg?si=qZ58mr4lvRBGSGvU',
        '7': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/jing-jang.jpg',
        '8': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/RGB-model-1.jpg',
        '9': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/wszystko2.png',
        '10': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/wiosna.png',
        '11': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/lato.png',
        '12': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/jesien.png',
        '13': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/zima.png',
        '14': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/wszystko2.png',
        '15': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/diament2.png',
        '16': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/nieskonczonosc.jpg',
        '17': 'https://youtu.be/Nj5IK_nU4hs?si=YOhmdPemmhwC5CUO',
        '18': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/farby-swiatlo.png',
        '19': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/wiosna2.png',
        '20': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/lato2.png',
        '21': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/jesien2.png',
        '22': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/zima2.png',
        '23': 'https://symulacja-rgb-zmiany.deejaykey32.workers.dev',
        '24': 'https://youtu.be/8QKboVU6aCo?si=wSBxGyrEdFvqaRMR',
        '25': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/gwiazda-dawida.jpg',
        '26': 'https://youtu.be/lKVgoT3JsRE?si=D-OmYREfEAVRgxeS',
        '27': 'https://youtu.be/DXmNOQea3Ao?si=nmfqpcGUaHw8wfGj',
        '28': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/wszystko2.png',
        '29': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/gwiazda-dawida.jpg',
        '30': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/gwiazda-dawida-zielony.png',
        '31': 'https://www.youtube.com/watch?v=l-vOVXNR-00&list=PLOrIokJN_wIc',
        '32': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/znak.gif',
        '33': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/gwiazda-dawida-zielony.png',
        '34': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/prezentacja-RGB-CMY.png',
        '35': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/Jezus-i-piotr-z-kluczami.jpg',
        '36': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/ombw.jpg',
        '37': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/stworzenie-pieklo.jpg',
        '38': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/wspolnota_ruch_szensztacki.jpg',
        '39': 'https://youtu.be/BoohNb-BPPw?si=YRlYB6zSEXrYWwHM',
        '40': 'https://youtu.be/a3fSfbKxOgo?si=wX2tLmzfeF2vToZM',
        '41': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/tecza.png',
        '42': 'https://www.youtube.com/watch?v=OwNvCpArm5E&list=PLcPaLNnBwMFQ&index=4',
        '43': 'https://www.youtube.com/watch?v=zEQwkuKxcuQ',
        '44': 'https://youtu.be/UVzD7WHOBUo?si=Xg-MMvb3Am-wVux0',
        '45': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/medalik.jpg',
        '46': 'https://www.youtube.com/watch?v=RbcUefsAnkw&list=PLzN0kNSY0xP60qNQEu56lM-xxelUROq59',
        '47': 'https://youtu.be/pJEk5WbPZww?si=Z1HBc_Mx1SPCq5X2',
        '48': 'https://www.youtube.com/watch?v=ra_A7JFrcQo&list=PLYkw_r77Ylneot8xKPw1ILrjQ19gsCEI_',
        '49': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/Generuj_pynn_animacj_202602091656.gif',
        '50': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/symbol2.gif',
        '51': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/symbol3.gif',
        '52': 'https://youtu.be/-GbWAqXosdo?si=WrUo0Vj8s1kwQvh-',
        '53': 'https://youtu.be/PeQeFT3hjMs?si=GtrUrPoej3IWi6pg',
        '54': 'https://raw.githubusercontent.com/deejaykey32-star/embik365/refs/heads/main/public/pliki/Obraz-milosierdzia-bozego-dla-swiata-calego--e3_zg6t.jpg',
        '55': 'https://youtu.be/CfadZa96V-s?si=2BSqZzlgVqe8k8uQ',
        '56': 'https://youtu.be/4bWamvu4luA?si=XORBGbGzFW1dZO_l',
        '57': 'https://wnr365.pages.dev/klepsydra',
        '58': 'https://wnr365.pages.dev/klepsydra3D',
        '59': 'https://wnr365.pages.dev/piramidy3D',
        '60': 'https://wnr365.pages.dev/model-8',
        '61': 'https://wnr365.pages.dev/siec',
        '62': 'https://codepen.io/Aledom/full/emZXYjJ',
        '63': 'https://sites.google.com/view/model-duchowo-optyczny/full-page-embed',
        'peligrim365': 'https://peligrim365.pages.dev',
        'peligrim-365': 'https://peligrim365.pages.dev',
        'pieligrim365': 'https://peligrim365.pages.dev',
        'via-air': 'https://peligrim365.pages.dev',
        'ww-trinity': 'https://peligrim365.pages.dev',
        'ww_trinity': 'https://peligrim365.pages.dev',
        'wwtrinity': 'https://peligrim365.pages.dev',
        'peligrim-nav': 'https://peligrim365.pages.dev',
        'peligrim_nav': 'https://peligrim365.pages.dev',
        'peligrim': 'https://peligrim365.pages.dev',
        'widoki': 'https://widoki.pages.dev',
        'widoki-peligrim': 'https://widoki.pages.dev',
        'widoki_peligrim': 'https://widoki.pages.dev',
        'peigrim-nav': 'https://peligrim365.pages.dev',
        'peigrim_nav': 'https://peligrim365.pages.dev',
        'peigrim': 'https://peligrim365.pages.dev',
        'szlak-pielgrzyma': 'https://peligrim365.pages.dev',
        'msza': 'https://msza.pages.dev',
        'mszal': 'https://msza.pages.dev',
        'liturgia': 'https://liturgia-biq.pages.dev/',
        'liturgia-online': 'https://liturgia-biq.pages.dev/',
        'liturgia-biq': 'https://liturgia-biq.pages.dev/',
        'transmisje': 'https://liturgia-biq.pages.dev/',
        'spowiedz': 'https://spowiedz.pages.dev',
        'rachunek-sumienia': 'https://spowiedz.pages.dev',
        'rachunek_sumienia': 'https://spowiedz.pages.dev',
        'pokuta': 'https://spowiedz.pages.dev',
        'rozaniec-tradycyjny': 'https://rosa-pomp.pages.dev',
        'rozaniec_tradycyjny': 'https://rosa-pomp.pages.dev',
        'rosa-pomp': 'https://rosa-pomp.pages.dev',
        'rosarium': 'https://rosa-pomp.pages.dev',
        'nowenna-pompejanska': 'https://rosa-pomp.pages.dev/',
        'pompejanka': 'https://rosa-pomp.pages.dev/',
        'langusta': 'https://langusta.pages.dev',
        'langusta-plan': 'https://langusta.pages.dev',
        'langusta_plan': 'https://langusta.pages.dev',
        'szlaki-biblijne': '/szlaki-biblijne',
        'pieklo-niebo': 'https://pieklo-niebo.pages.dev',
        'pieklo_niebo': 'https://pieklo-niebo.pages.dev',
        'origami': 'https://pieklo-niebo.pages.dev',
        'swiatynia': 'https://temple365.pages.dev',
        'temple365': 'https://temple365.pages.dev',
        'temple': 'https://temple365.pages.dev',
        'viaair': 'https://via-air.pages.dev',
        'widoki-alex-player': 'https://widoki-alex-player.pages.dev',
        'alex-player': 'https://widoki-alex-player.pages.dev',
        'alexplayer': 'https://widoki-alex-player.pages.dev',
        'mapa-aon': 'https://mapa-aon.pages.dev',
        'histada': 'https://histada.pages.dev',
        'histada-app': 'https://histada.pages.dev',
        'histada-v2': 'https://histada.pages.dev/v2',
        'histada2': 'https://histada.pages.dev/v2',
        'gra': 'https://histada.pages.dev',
        'gra-histada': 'https://histada.pages.dev',
        'klepsydra': '/klepsydra',
        'klepsydra3d': '/klepsydra3D',
        'klepsydra3D': '/klepsydra3D',
        'piramidy': '/piramidy3D',
        'piramidy3d': '/piramidy3D',
        'piramidy3D': '/piramidy3D',
        'model-8': '/model-8',
        'model8': '/model-8',
        'model-3d-8': '/model-8',
        'siec': '/siec'
      };

      const targetUrl = zMap[zNum];
      if (targetUrl && typeof window !== 'undefined') {
        window.location.href = targetUrl;
      }
      return { sectionId: 'grafika', date: getTodayCycleDate(), subview: 'grafika' };
    }

    if (parts[0] === 'paczka' || parts[0] === 'paczki' || parts[0] === 'aistudio' || parts[0] === 'ai-studio') {
      const packageId = parts[1] || (parts[0].startsWith('pkg_') ? parts[0] : undefined);
      return { sectionId: 'grafika', date: getTodayCycleDate(), subview: 'aistudio', packageId };
    }

    const firstSec = parseSectionSlug(parts[0]);
    if (firstSec) {
      sectionId = firstSec;
      if (parts.length > 1) {
        const foundDate = parseDaySlug(parts[1]);
        if (foundDate) {
          date = foundDate;
          if (parts.length > 2) {
            subview = parts[2];
            if (parts[2] === 'pdf' && parts[3]) {
              pdfId = parts[3];
            } else if (/^(?:strona|page)[-_]?(\d+)$/i.test(parts[2])) {
              const m = parts[2].match(/\d+/);
              if (m) flipbookPage = parseInt(m[0], 10);
            }
          }
        } else {
          // Second part might be a subview directly e.g. /info365/admin or /info365/kalendarz
          subview = parts[1];
          if (parts[1] === 'pdf' && parts[2]) {
            pdfId = parts[2];
          }
        }
      }
    } else {
      // First part could be day slug or admin
      const foundDate = parseDaySlug(parts[0]);
      if (foundDate) {
        date = foundDate;
        if (parts.length > 1) {
          const secondSec = parseSectionSlug(parts[1]);
          if (secondSec) sectionId = secondSec;
          else subview = parts[1];
        }
      } else if (parts[0] === 'admin' || parts[0] === 'panel') {
        subview = 'admin';
      } else if (parts[0] === 'kalendarz' || parts[0] === 'calendar') {
        subview = 'kalendarz';
      } else if (parts[0] === 'pobierz' || parts[0] === 'download') {
        subview = 'pobierz';
      } else if (parts[0] === 'kody-qr' || parts[0] === 'qr') {
        subview = 'kody-qr';
      } else if (parts[0] === 'aistudio' || parts[0] === 'ai-studio' || parts[0] === 'paczkai' || parts[0] === 'symulacje' || parts[0] === 'symulacja' || parts[0].includes('pkg_') || parts[0].includes('aistudio')) {
        subview = 'aistudio';
        const pkgId = parts[0].startsWith('pkg_') ? parts[0] : parts[1];
        return { sectionId: 'grafika', date: getTodayCycleDate(), subview: 'aistudio', packageId: pkgId };
      } else if (parts[0] === 'grafika' || parts[0] === 'media' || parts[0] === 'zasoby' || parts[0] === 'uploads' || parts[0] === 'galeria' || parts[0] === 'materialy') {
        subview = 'grafika';
      }
    }
  }

  return { sectionId, date, subview, pdfId, flipbookPage };
}

/**
 * Builds the canonical URL pathname string for given section, date, subview
 * Format: /sekcja/dzień (e.g. /wnr365/25-grudnia or /rhz365/13-wrzesnia)
 */
export function buildUrlSlug(route: {
  sectionId: SectionId;
  date?: CycleDate;
  subview?: string;
  pdfId?: string;
  flipbookPage?: number;
}): string {
  if (route.sectionId === 'grafika' && (route.subview === 'aistudio' || route.subview === 'ai-studio')) {
    return '/grafika/aistudio';
  }
  if (route.sectionId === 'mapa') {
    return '/mapa';
  }
  if (route.sectionId === 'histada') {
    return '/histada';
  }
  if (route.sectionId === 'nowyRHZ') {
    return '/nowy-rhz';
  }
  if (route.sectionId === 'szlaki_biblijne') {
    return '/szlaki-biblijne';
  }
  if (route.sectionId === 'polecane_slowo') {
    return '/polecane';
  }
  if (route.sectionId === 'radio') {
    return route.subview ? `/radio?stacja=${route.subview}` : '/radio';
  }

  const parts: string[] = [route.sectionId];

  if (route.date && (route.sectionId as string) !== 'info365') {
    parts.push(getCanonicalDateSlug(route.date));
  } else if (route.date && route.subview) {
    parts.push(getCanonicalDateSlug(route.date));
  }

  if (route.pdfId) {
    parts.push('pdf', route.pdfId);
  } else if (route.flipbookPage) {
    parts.push(`strona-${route.flipbookPage}`);
  } else if (route.subview) {
    parts.push(route.subview);
  }

  return `/${parts.join('/')}`;
}

/**
 * Updates browser URL pathname without causing a page reload
 * Resulting URL format: widokinaraj.pl/sekcja/dzień or #sekcja
 */
export function updateBrowserUrlSlug(route: {
  sectionId: SectionId;
  date?: CycleDate;
  subview?: string;
  pdfId?: string;
  flipbookPage?: number;
  packageId?: string;
  lang?: string;
}): void {
  if (typeof window === 'undefined') return;
  const path = buildUrlSlug(route);
  const currentParams = new URLSearchParams(window.location.search);
  const activeLang =
    route.lang ||
    (() => {
      try { return localStorage.getItem('drogowskazy_lang') || ''; } catch { return ''; }
    })() ||
    currentParams.get('lang') ||
    '';
  if (activeLang) {
    currentParams.set('lang', activeLang);
  }
  const search = currentParams.toString() ? `?${currentParams.toString()}` : '';
  let targetUrl = `${path}${search}`;
  if (route.subview === 'aistudio' && route.packageId) {
    targetUrl = `${path}${search}#paczka/${route.packageId}`;
  } else if (window.location.hash && window.location.hash.startsWith('#')) {
    const cleanHash = window.location.hash.replace(/^#\/?/, '').split('/')[0];
    if (cleanHash === route.sectionId || (route.subview && cleanHash === route.subview)) {
      return;
    }
  }
  if (
    window.location.pathname !== path ||
    window.location.search !== search ||
    (route.packageId && !window.location.hash.includes(route.packageId))
  ) {
    window.history.replaceState(null, '', targetUrl);
  }
}

/**
 * Copy current full URL with slug to user clipboard
 */
export async function copyCurrentPageUrl(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    await navigator.clipboard.writeText(window.location.href);
    return true;
  } catch {
    return false;
  }
}
