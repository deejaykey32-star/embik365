export type SectionId = 
  | 'info365'       // Wstęp i przewodnik po sekcjach
  | 'wnr365'        // blog "Widoki na Raj"
  | 'wnr366'        // backward-compat alias
  | 'rhz365'        // modlitwa "Różaniec Historii Zbawienia"
  | 'nowyRHZ'       // Nowy Różaniec Historii Zbawienia - nowyRHZ365 (365 dni, 2 cykle)
  | 'pompejanka'    // Pompejanka — 54-dniowa Nowenna Pompejańska (rosa-pomp.pages.dev)
  | 'biblia365'     // czytanie Pisma Świętego i Apokryfów
  | 'biblia365plan' // Plan Czytania Biblii 365 • Komentarz & Lektor AI (biblia365plan.pages.dev)
  | 'langusta_plan' // Langusta Plan — Słowo i Langusta • Plan Czytania Biblii (langusta.pages.dev)
  | 'szlaki_biblijne' // Biblia 365 · Szlaki biblijne — Atlasy, makiety 3D i studium Pisma
  | 'polecane_slowo' // Polecane — Kaznodzieje, bibliści i teolodzy komentujący Biblię i teologię
  | 'mapa'          // Trójjedyna Pielgrzymka Gwiaździsta i Szlak Orlich Gniazd
  | 'histada'       // Gra Histada - Trylogia dla poszukujących
  | 'ebook_wnr'     // ebook WnR365 w formie przewracanych kartek
  | 'ebook_rhz'
  | 'ebook_nowyrhz'     // ebook RHZ365 w formie przewracanych kartek
  | 'ebook_biblia'  // Biblia365 w formie przewracanych kartek
  | 'bio365'        // biografia mnie i żony w formie przewracanych kartek
  | 'radio'         // Radio Internetowe 24/7 (4 stacje w pętli)
  | 'grafika'       // galeria materiałów i ilustracji administratora z edytorem WYSIWYG
  | 'wideo'         // Generator Wideo MP4 dla YouTube (1080p, napisy karaoke, lektor)
  | 'alexplayer'    // Widoki na Raj & Alex i Dom — Odtwarzacz YouTube (widoki-alex-player.pages.dev)
  | 'via_air'       // Via Trinitatis 365 – Pure Walk Edition (via-air.pages.dev)
  | 'ww_trinity'    // WW Trinity — Worldwide Trinity | Ogólnoświatowa Trójjedyna Pielgrzymka Gwiaździsta (ww-trinity.pages.dev)
  | 'peligrim365'   // Peligrim365 — Całoroczna Pielgrzymka Piesza i Cyfrowa (peligrim365.pages.dev)
  | 'widoki_peligrim' // Widoki na Raj · Peligrim365 — 365 dni pielgrzymowania przez Słowo (widoki.pages.dev)
  | 'peligrim_nav'  // legacy alias -> Peligrim365
  | 'msza'          // Msza — Mszał Rzymski i Lekcjonarz (msza.pages.dev)
  | 'liturgia'      // Liturgia Online — Transmisje Mszy Świętych (liturgia-biq.pages.dev)
  | 'spowiedz'      // Spowiedź — Rachunek Sumienia i Przygotowanie do Spowiedzi (spowiedz.pages.dev)
  | 'pieklo_niebo'  // Piekło – Niebo — Kreator Origami A4 (pieklo-niebo.pages.dev)
  | 'swiatynia'     // Świątynia — Jeruzalem • Makiety biblijne 2D i 3D (temple365.pages.dev)
  | 'ksiazki_amazon' // Seria książkowa „Widoki na Raj” na Amazon.pl (Amazon.pl)
  | 'portal_embik365' // Portal eMBiK365 — Widoki na Raj – Przestrzeń Spotkania (wytyczne i wizualizacja)
  | 'ustawienia';   // Ustawienia aplikacji, wersje natywne (Android APK/AAB, iOS IPA, PWA) oraz personalizacja

export type SectionType = 'reader' | 'flipbook' | 'info';

export interface QrCodeItem {
  id: string;
  title: string;                 // Tytuł kodu QR (np. "Wpis WnR365 na dziś")
  displayLabel: string;          // Nazwa wyświetlana pod kodem QR
  shortUrl: string;              // Skrócony adres URL (przypisany na stałe)
  fullUrl: string;               // Pełny adres URL (dynamicznie zmieniany)
  sectionId?: SectionId | string;
  category?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface SectionMeta {
  id: SectionId;
  name: string;
  shortTitle: string;
  subtitle: string;
  type: SectionType;
  description: string;
  badge: string;
  icon: string;
  accentColor: string;
  bgGradient: string;
  imageUrl?: string;
}

export interface SectionShowcaseConfig {
  id: SectionId | string;
  name: string;
  badge: string;
  shortDesc: string;
  fullDesc: string;
  imageUrl: string;
  imageAlt: string;
  color?: string;
  bgGradient?: string;
  qrId?: string;
  hidden?: boolean;
  externalUrl?: string;
  openInNewTab?: boolean;
}

export interface HomePageConfig {
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl?: string;
  introHtml: string;
  showcases: SectionShowcaseConfig[];
}


export interface CycleDate {
  dayNumber: number; // 1 to 365 (or 366)
  day: number;       // 1 to 31
  month: number;     // 1 to 12 (1 = styczeń, 12 = grudzień)
  monthName: string; // "grudnia", "stycznia", etc.
  dateKey: string;   // e.g. "12-25", "01-01"
  displayDate: string; // e.g. "25 grudnia", "1 stycznia"
  isCycleStart?: boolean;
  isCycleEnd?: boolean;
  season?: string;
}

export type BookFormat = 'pdf' | 'epub' | 'docx';

export interface UploadedPdf {
  id: string;
  filename: string;
  originalName: string;
  format?: BookFormat;
  url: string;
  size: number;
  sectionId: SectionId | string;
  dayNumber?: number;
  dateKey?: string;
  title: string;
  description?: string;
  uploadedAt: string;
}

export type UploadedFile = UploadedPdf;

export interface SupportedLanguage {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { code: 'pl', name: 'Polski', nativeName: 'Polski', flag: '🇵🇱' },
  { code: 'en', name: 'Angielski', nativeName: 'English', flag: '🇬🇧' },
  { code: 'es', name: 'Hiszpański', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'it', name: 'Włoski', nativeName: 'Italiano', flag: '🇮🇹' },
  { code: 'de', name: 'Niemiecki', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'fr', name: 'Francuski', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'pt', name: 'Portugalski', nativeName: 'Português', flag: '🇵🇹' },
  { code: 'uk', name: 'Ukraiński', nativeName: 'Українська', flag: '🇺🇦' },
  { code: 'la', name: 'Łacina', nativeName: 'Lingua Latina', flag: '🇻🇦' },
  { code: 'cs', name: 'Czeski', nativeName: 'Čeština', flag: '🇨🇿' },
  { code: 'sk', name: 'Słowacki', nativeName: 'Slovenčina', flag: '🇸🇰' },
  { code: 'hu', name: 'Węgierski', nativeName: 'Magyar', flag: '🇭🇺' },
  { code: 'ro', name: 'Rumuński', nativeName: 'Română', flag: '🇷🇴' },
  { code: 'lt', name: 'Litewski', nativeName: 'Lietuvių', flag: '🇱🇹' },
  { code: 'el', name: 'Grecki', nativeName: 'Ελληνικά', flag: '🇬🇷' },
  { code: 'ru', name: 'Rosyjski', nativeName: 'Русский', flag: '🌐' }
];

export interface SectionEntry {
  id?: string;
  sectionId?: SectionId | string;
  dateKey: string;
  dayNumber: number;
  title: string;
  subtitle?: string;
  passage?: string; // For Biblia365
  apocryphaPassage?: string; // For Biblia365
  mystery?: string; // For RHZ365 / Nowy RHZ
  stageTitle?: string; // Epoka / Etap for RHZ365 / Nowy RHZ
  partTitle?: string; // Część for RHZ365 / Nowy RHZ
  sub?: string; // Nazwa tajemnicy
  cycle?: number; // Numer cyklu (1 lub 2)
  intention?: string; // For RHZ365
  decade?: string; // For RHZ365
  content: string; // Main text / reflection / chapter
  prayer?: string;
  quote?: string;
  authorNotes?: string; // Especially for Bio365
  image?: string;
  pdfs?: UploadedPdf[];
  qrBadges?: Array<{
    id?: string;
    title: string;
    subtitle?: string;
    link?: string;
    url?: string;
    shortUrl?: string;
    image: string;
    pdfPage?: number;
  }>;
  updatedAt?: string;
  homeConfig?: HomePageConfig;
  translations?: Record<string, {
    title: string;
    subtitle?: string;
    content: string;
    prayer?: string;
    mystery?: string;
    intention?: string;
    quote?: string;
  }>;
}

export interface AdminUser {
  email: string;
  name: string;
  role: 'ADMIN' | 'USER';
  avatar?: string;
}

export type AppTheme = 'light' | 'dark';
export type AppThemeMode = AppTheme | 'system';

export type RosaryVariant = 
  | 'full_50_rgba'    // 1. 6 dużych przezroczystych paciorków i 50 małych w modelu RGBA
  | 'full_50_cmyk'    // 2. 6 dużych przezroczystych paciorków i 50 małych w modelu CMYK
  | 'line_13_rgba'    // 3. 2 duże paciorki i 13 małych w jednej linii w modelu RGBA
  | 'line_13_cmyk'    // 4. 2 duże paciorki przezroczyste i 13 małych w jednej linii w modelu CMYK
  | 'circle_13_rgba'  // 5. 2 duże paciorki przezroczyste i 13 małych w okręgu w modelu RGBA
  | 'circle_13_cmyk'; // 6. 2 duże paciorki przezroczyste i 13 małych w okręgu w modelu CMYK

export interface GitHubConfig {
  owner: string;
  repo: string;
  branch: string;
  token?: string;
  autoSync: boolean;
  useGitHubAsPrimarySource: boolean;
  lastSyncTime?: string;
}
