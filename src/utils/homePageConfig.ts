import { HomePageConfig, SectionShowcaseConfig, SectionId } from '../types';
import { Feather, Cross, BookOpen, Book, Compass, Library, HeartHandshake, Image as ImageIcon, Map, Gamepad2, Sparkles, Radio, Video, Smartphone, Headphones, Globe, Navigation, ShoppingBag, Church, Layers, Sun, Landmark, Tv, Flame, GraduationCap } from 'lucide-react';
import rhzMainImg from '../pliki/rhz-main.jpg';
import wnrMainImg from '../pliki/wnr-main.jpg';
import bibliaMainImg from '../pliki/biblia-main.jpg';
import bibliaPlanImg from '../pliki/biblia365plan-main.jpg';
import langustaPlanImg from '../pliki/langusta-plan-main.svg';
import szlakiBiblijneMainImg from '../pliki/szlaki-biblijne-main.svg';
import polecaneSlowoImg from '../pliki/polecane-slowo-main.svg';
import alexPlayerImg from '../pliki/widoki-alex-player-main.jpg';
import jezusMainImg from '../pliki/jezus-main.jpg';
import peligrim365Img from '../pliki/peligrim365-main.jpg';
import widokiPeligrimImg from '../pliki/widoki-peligrim-main.svg';
import mszaMainImg from '../pliki/msza-main.jpg';
import liturgiaOnlineImg from '../pliki/liturgia-online-main.svg';
import spowiedzMainImg from '../pliki/spowiedz-main.jpg';
import pompejankaMainImg from '../pliki/pompejanka-main.svg';
import piekloNieboMainImg from '../pliki/pieklo-niebo-main.jpg';
import swiatyniaMainImg from '../pliki/swiatynia-main.svg';
import widokiMisjaImg from '../pliki/widoki-misja-main.png';
import okladkiKompletImg from '../pliki/okładki-komplet.png';

export const SECTION_ICONS_MAP: Record<string, any> = {
  wnr365: Feather,
  wnr366: Feather,
  rhz365: Cross,
  nowyRHZ: Sparkles,
  pompejanka: Flame,
  biblia365: BookOpen,
  biblia365plan: BookOpen,
  langusta_plan: BookOpen,
  szlaki_biblijne: Map,
  polecane_slowo: GraduationCap,
  peligrim365: Compass,
  widoki_peligrim: Sun,
  via_air: Compass,
  alexplayer: Headphones,
  ww_trinity: Globe,
  peligrim_nav: Navigation,
  msza: Church,
  liturgia: Tv,
  spowiedz: HeartHandshake,
  pieklo_niebo: Layers,
  swiatynia: Landmark,
  portal_embik365: Globe,
  ksiazki_amazon: ShoppingBag,
  mapa: Map,
  histada: Gamepad2,
  ebook_wnr: Book,
  ebook_rhz: Compass,
  ebook_nowyrhz: Sparkles,
  ebook_biblia: Library,
  bio365: HeartHandshake,
  info365: Compass,
  grafika: ImageIcon,
  radio: Radio,
  wideo: Video,
  ustawienia: Smartphone
};

export const DEFAULT_HOME_PAGE_CONFIG: HomePageConfig = {
  heroTitle: 'Droga365',
  heroSubtitle: 'Roczny cykl od 25 grudnia do 24 grudnia • 7 Dzieł w Jednym Miejscu',
  heroImageUrl: widokiMisjaImg,
  introHtml: `
    <p style="font-size: 18px; line-height: 1.7; margin-bottom: 16px;">
      Witaj w <strong>Droga365</strong> – kompleksowej przestrzeni duchowej i czytelniczej, w której wiara łączy się z literaturą, modlitwą różańcową, Pismem Świętym oraz osobistym świadectwem życia.
    </p>
    <p style="font-size: 16px; line-height: 1.7; margin-bottom: 16px;">
      Roczny cykl aplikacji rozpoczyna się <strong>25 grudnia</strong> (w Uroczystość Narodzenia Pańskiego) i biegnie nieprzerwanie do <strong>24 grudnia</strong> (Wigilii). Każdego dnia otrzymujesz nową porcję strawy duchowej, rozważań, modlitw i świadectwa.
    </p>
    <p class="portal-callout">
      Wybierz interesującą Cię sekcję poniżej lub kliknij w ilustrację bądź opis, aby przejść bezpośrednio do wybranego tomu.
    </p>
  `,
  showcases: [
    {
      id: 'wnr365',
      name: 'WnR365',
      badge: 'Blog Codzienny',
      shortDesc: 'Widoki na Raj – codzienne spojrzenie na świat oczami wiary, nadziei i perspektywy wieczności.',
      fullDesc: 'Codzienny zbiór głębokich rozważań, aforyzmów i medytacji. Każdego dnia nowy wpis pomagający odnaleźć Boga w codziennych sytuacjach i dostrzec horyzont Wieczności.',
      imageUrl: wnrMainImg,
      imageAlt: 'Grafika Główna Widoki na Raj (WnR365)',
      color: '#b45309',
      bgGradient: 'from-amber-900/20 via-amber-800/10 to-transparent',
      qrId: 'qr_wnr365'
    },
    {
      id: 'rhz365',
      name: 'RHZ365',
      badge: 'Modlitwa & Różaniec',
      shortDesc: 'Różaniec Historii Zbawienia – cyfrowa medytacja różańcowa w koncepcji "IN-LOVE".',
      fullDesc: 'Unikalna modlitwa różańcowa prowadząca przez całą Historię Zbawienia. Zawiera interaktywny różaniec w 6 modelach do wyboru (RGBA i CMYK, 50+6 oraz w linii i okręgu).',
      imageUrl: rhzMainImg,
      imageAlt: 'Grafika Główna Różaniec Historii Zbawienia (RHZ365)',
      color: '#0369a1',
      bgGradient: 'from-sky-900/20 via-sky-800/10 to-transparent',
      qrId: 'qr_rhz365'
    },
    {
      id: 'nowyRHZ',
      name: 'nowyRHZ365',
      badge: 'nowyRHZ365 • 365 dni (2 Cykle)',
      shortDesc: 'nowyRHZ365 – Nowy Różaniec Historii Zbawienia: 2 cykle po 175 tajemnic przez 365 dni w roku.',
      fullDesc: 'nowyRHZ365 – Nowy Różaniec Historii Zbawienia na 365 dni w roku podzielony na 2 cykle po 175 tajemnic z przerwą letnią (18–24 VI) i adwentową (17–24 XII). Zawiera 10 dopowiedzeń po słowie „Jezus” do każdego Zdrowaś Maryjo, wbudowanego lektora syntezy mowy i zliczanie dziesiątek.',
      imageUrl: rhzMainImg,
      imageAlt: 'nowyRHZ365 – Nowy Różaniec Historii Zbawienia',
      color: '#b8892b',
      bgGradient: 'from-amber-950/20 via-sky-900/10 to-transparent',
      qrId: 'qr_nowyrhz',
      hidden: false
    },
    {
      id: 'pompejanka',
      name: 'Pompejanka',
      badge: 'Nowenna Pompejańska • rosa-pomp.pages.dev',
      shortDesc: '54-dniowa Nowenna Pompejańska „nie do odparcia” — 27 dni części błagalnej i 27 dni części dziękczynnej z kalendarzem i lektorem.',
      fullDesc: 'Pompejanka (rosa-pomp.pages.dev) — kompletny przewodnik po 54-dniowej Nowennie Pompejańskiej (27 dni części błagalnej oraz 27 dni części dziękczynnej), wszystkie tajemnice różańca dziennie, modlitwy wstępne i końcowe, śledzenie postępów oraz lektor audio.',
      imageUrl: pompejankaMainImg,
      imageAlt: 'Pompejanka — 54-dniowa Nowenna Pompejańska (rosa-pomp.pages.dev)',
      color: '#be123c',
      bgGradient: 'from-rose-950/25 via-amber-900/15 to-transparent',
      externalUrl: 'https://rosa-pomp.pages.dev/',
      openInNewTab: true,
      hidden: false
    },
    {
      id: 'biblia365',
      name: 'Biblia365',
      badge: 'Słowo Boże i Apokryfy',
      shortDesc: 'Roczny plan lektury Pisma Świętego wzbogacony o bezcenne wczesnochrześcijańskie apokryfy.',
      fullDesc: 'Codzienna porcja natchnionego Słowa Bożego wraz z komentarzami i tekstami wczesnej tradycji chrześcijańskiej, pozwalająca przeczytać Biblię w rocznym cyklu.',
      imageUrl: bibliaMainImg,
      imageAlt: 'Grafika Główna Biblia365 i Apokryfy',
      color: '#15803d',
      bgGradient: 'from-emerald-900/20 via-emerald-800/10 to-transparent',
      qrId: 'qr_biblia365',
      hidden: false
    },
    {
      id: 'biblia365plan',
      name: 'Biblia365 Plan',
      badge: 'Plan Czytania • biblia365plan.pages.dev',
      shortDesc: 'Plan czytania Pisma Świętego dzień po dniu, księga po księdze i rozdział po rozdziale z lektorem AI.',
      fullDesc: 'Interaktywny plan czytania Pisma Świętego z automatycznym śledzeniem postępów na wszystkich urządzeniach, komentarzem hebrajskim, aramejskim, greckim i łacińskim, kontekstem geopolitycznym, florą i fauną oraz lektorem AI. Dostępny na platformie biblia365plan.pages.dev.',
      imageUrl: bibliaPlanImg,
      imageAlt: 'Biblia 365 - Plan Czytania, Komentarz & Lektor AI (biblia365plan.pages.dev)',
      color: '#059669',
      bgGradient: 'from-emerald-950/20 via-teal-900/10 to-transparent',
      qrId: 'qr_biblia365plan',
      externalUrl: 'https://biblia365plan.pages.dev',
      openInNewTab: true,
      hidden: false
    },
    {
      id: 'langusta_plan',
      name: 'Langusta Plan',
      badge: 'Słowo i Langusta • langusta.pages.dev',
      shortDesc: 'Czteroletni i roczny plan czytania Biblii na 4 tory równoległe z nagraniami o. Adama Szustaka OP, rekolekcjami i tekstem słowo po słowie.',
      fullDesc: 'Słowo i Langusta — Plan Czytania Biblii (langusta.pages.dev): czteroletni i roczny plan lektury Pisma Świętego na cztery tory równoległe z nagraniami o. Adama Szustaka OP (Langusta na Palmie), powiązanymi rekolekcjami, podświetlaniem tekstu słowo po słowie i trwałą synchronizacją postępu.',
      imageUrl: langustaPlanImg,
      imageAlt: 'Langusta Plan — Słowo i Langusta • Plan Czytania Biblii (langusta.pages.dev)',
      color: '#ea580c',
      bgGradient: 'from-orange-950/25 via-emerald-950/15 to-transparent',
      externalUrl: 'https://langusta.pages.dev',
      openInNewTab: true,
      hidden: false
    },
    {
      id: 'szlaki_biblijne',
      name: 'Szlaki Biblijne',
      badge: 'Biblia 365 • 11 modułów • 100 opracowań',
      shortDesc: 'Interaktywne atlasy i mapy (Ziemia Obiecana, Mojżesz i Jozue, Śladami Jezusa), drzewa genealogiczne, 12 makiet 3D, encyklopedia i synopsa Ewangelii.',
      fullDesc: 'Biblia 365 · Szlaki biblijne — kompletny zbiór offline łączący 11 modułów i 100 opracowań: Śladami Jezusa, Mojżesza i Jozuego, Ziemię Obiecaną, 20 map historii zbawienia, drzewa genealogiczne, 12 makiet 3D, encyklopedię biblijną, tematy i sieć powiązań, synopsę Ewangelii oraz Dwa Testamenty ze zsynchronizowanym motywem jasnym i ciemnym.',
      imageUrl: szlakiBiblijneMainImg,
      imageAlt: 'Biblia 365 · Szlaki biblijne — Interaktywne atlasy, mapy i makiety 3D',
      color: '#164e40',
      bgGradient: 'from-emerald-950/25 via-amber-950/15 to-transparent',
      hidden: false
    },
    {
      id: 'polecane_slowo',
      name: 'Polecane',
      badge: 'Kaznodzieje, Bibliści & KKK',
      shortDesc: '24 sprawdzone głosy: Biblia, Katechizm Kościoła Katolickiego (KKK), dogmatyka, patrystyka, tomizm oraz nauka i wiara.',
      fullDesc: 'Przekrojowy przewodnik po 24 polskich kaznodziejach, biblistach, teologach i ośrodkach komentujących Pismo Święte, Katechizm Kościoła Katolickiego (KKK), Sumę Teologiczną, Ojców Kościoła oraz relację nauki i wiary: o. Adam Szustak OP, o. Remi Recław SJ, dr hab. Marcin Majewski, ks. Grzegorz Strzelczyk, ks. Marek Starowieyski, ks. Michał Heller, prof. Krzysztof Meissner, Instytut Tomistyczny, Opactwo w Tyńcu i inni.',
      imageUrl: polecaneSlowoImg,
      imageAlt: 'Polecane — Kaznodzieje, bibliści, teolodzy i komentarze do KKK',
      color: '#b45309',
      bgGradient: 'from-amber-950/20 via-emerald-950/10 to-transparent',
      hidden: false
    },
    {
      id: 'peligrim365',
      name: 'Peligrim365',
      badge: 'Całoroczna Pielgrzymka • peligrim365.pages.dev',
      shortDesc: 'Całoroczna aplikacja pielgrzymkowa łącząca Mapę AON, Via Air, WW Trinity i Peligrim Nav 3D w jednym miejscu.',
      fullDesc: 'Darmowa, całoroczna aplikacja pielgrzymkowa łącząca Mapę AON, Via Air, WW Trinity i Peligrim Nav 3D. Trasa piesza bez promów (14 czerwca – 13 czerwca) z Kochłowic przez Jasną Górę, Pustynię Błędowską, Ojców, Łagiewniki, Kalwarię, Panewniki, Santiago, Watykan i Egipt do Jerozolimy i z powrotem — z mapami OpenStreetMap, lektorem offline TTS oraz codziennymi czytaniami WnR365, RHZ365 i Biblia365 na peligrim365.pages.dev.',
      imageUrl: peligrim365Img,
      imageAlt: 'Peligrim365 — Całoroczna Pielgrzymka Piesza i Cyfrowa (peligrim365.pages.dev)',
      color: '#059669',
      bgGradient: 'from-emerald-950/20 via-teal-900/10 to-transparent',
      qrId: 'qr_peligrim365',
      externalUrl: 'https://peligrim365.pages.dev',
      openInNewTab: true,
      hidden: false
    },
    {
      id: 'widoki_peligrim',
      name: 'Widoki · Peligrim365',
      badge: 'Droga przez Słowo • widoki.pages.dev',
      shortDesc: '365 dni pielgrzymowania przez Słowo, świat i życie — program dnia od jutrzni do komplety, filmy dnia, mapa, lektor i biblioteka.',
      fullDesc: 'Widoki na Raj · Peligrim365 (widoki.pages.dev) — codzienny program pielgrzymowania przez Słowo, świat i życie w rytmie pełnym lub skróconym, od jutrzni do komplety, z osadzonymi filmami dnia, interaktywną mapą szlaku, kalendarzem 365 dni, lektorem głosowym oraz biblioteką.',
      imageUrl: widokiPeligrimImg,
      imageAlt: 'Widoki na Raj · Peligrim365 — Droga przez Słowo (widoki.pages.dev)',
      color: '#153f36',
      bgGradient: 'from-emerald-950/25 via-amber-900/15 to-transparent',
      externalUrl: 'https://widoki.pages.dev',
      openInNewTab: true,
      hidden: false
    },
    {
      id: 'histada',
      name: 'Gra: Histada',
      badge: 'Wersja 1.0 & 2.0 • histada.pages.dev',
      shortDesc: '„Dzieje i historia – historia się dzieje.” Trylogia gier dla poszukujących prawdy — wybór wersji 1.0 (histada.pages.dev) oraz 2.0 (histada.pages.dev/v2).',
      fullDesc: 'Autorski projekt gry łączącej historię, kulturę, naukę, filozofię i wiarę. Kliknij, aby wybrać wersję 1.0 (histada.pages.dev) lub nową wersję 2.0 (histada.pages.dev/v2) z podglądem na żywo.',
      imageUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&auto=format&fit=crop&q=80',
      imageAlt: 'Projekt gry Histada - Dzieje i historia (histada.pages.dev)',
      color: '#7c3aed',
      bgGradient: 'from-purple-950/20 via-violet-900/10 to-transparent',
      qrId: 'qr_histada',
      hidden: false
    },
    {
      id: 'alexplayer',
      name: 'Widoki & Alex Player',
      badge: 'Odtwarzacz • widoki-alex-player.pages.dev',
      shortDesc: 'Odtwarzacz wszystkich utworów z kanałów YouTube @widokinaraj i @0minik0 ze zsynchronizowanym tekstem.',
      fullDesc: 'Odtwarzacz wszystkich utworów z kanałów YouTube @widokinaraj i @0minik0 z automatycznym i ręcznym odtwarzaniem, zapisem stanu odsłuchu oraz zsynchronizowanym tekstem karaoke wyraz po wyrazie. Dostępny na widoki-alex-player.pages.dev.',
      imageUrl: alexPlayerImg,
      imageAlt: 'Widoki na Raj & Alex i Dom — Odtwarzacz YouTube (widoki-alex-player.pages.dev)',
      color: '#0d9488',
      bgGradient: 'from-teal-950/20 via-cyan-900/10 to-transparent',
      qrId: 'qr_alexplayer',
      externalUrl: 'https://widoki-alex-player.pages.dev',
      openInNewTab: true,
      hidden: false
    },
    {
      id: 'msza',
      name: 'Msza',
      badge: 'Mszał & Lekcjonarz • msza.pages.dev',
      shortDesc: 'Mszał Rzymski i Lekcjonarz — obrzędy Mszy Świętej, kalendarz liturgiczny i czytania na każdy dzień roku.',
      fullDesc: 'Cyfrowy Mszał Rzymski z lekcjonarzami, kalendarzem liturgicznym oraz pełnymi tekstami obrzędów Mszy Świętej i czytań mszalnych na każdy dzień roku. Dostępny na dedykowanej platformie msza.pages.dev.',
      imageUrl: mszaMainImg,
      imageAlt: 'Msza — Mszał Rzymski i Lekcjonarz (msza.pages.dev)',
      color: '#9f1239',
      bgGradient: 'from-rose-950/20 via-amber-900/10 to-transparent',
      qrId: 'qr_msza',
      externalUrl: 'https://msza.pages.dev',
      openInNewTab: true,
      hidden: false
    },
    {
      id: 'liturgia',
      name: 'Liturgia Online',
      badge: 'Transmisje Mszy • liturgia-biq.pages.dev',
      shortDesc: 'Ogólnopolski katalog transmisji Mszy Świętych online z harmonogramem godzina po godzinie oraz kościół po kościele.',
      fullDesc: 'Liturgia Online — Transmisje Mszy Świętych (liturgia-biq.pages.dev): ogólnopolski katalog transmisji Mszy Świętych na żywo z harmonogramem godzina po godzinie oraz kościół po kościele, z filtrowaniem według miasta i diecezji.',
      imageUrl: liturgiaOnlineImg,
      imageAlt: 'Liturgia Online — Transmisje Mszy Świętych (liturgia-biq.pages.dev)',
      color: '#9f1239',
      bgGradient: 'from-rose-950/25 via-amber-900/15 to-transparent',
      externalUrl: 'https://liturgia-biq.pages.dev/',
      openInNewTab: true,
      hidden: false
    },
    {
      id: 'spowiedz',
      name: 'Spowiedź',
      badge: 'Rachunek Sumienia • spowiedz.pages.dev',
      shortDesc: 'Prywatny, lokalnie szyfrowany (AES-256) cyfrowy rachunek sumienia z darmowym lektorem TTS i przygotowaniem do spowiedzi.',
      fullDesc: 'Prywatny, lokalnie szyfrowany w przeglądarce (AES-256) cyfrowy rachunek sumienia z darmowym lektorem TTS i trybem nocnym, opracowany w oparciu o nauczanie Katechizmu Kościoła Katolickiego i papieży, rady ewangeliczne oraz czystość małżeńską. Dostępny na spowiedz.pages.dev.',
      imageUrl: spowiedzMainImg,
      imageAlt: 'Spowiedź — Rachunek Sumienia i Przygotowanie do Spowiedzi (spowiedz.pages.dev)',
      color: '#6d28d9',
      bgGradient: 'from-violet-950/20 via-purple-900/10 to-transparent',
      qrId: 'qr_spowiedz',
      externalUrl: 'https://spowiedz.pages.dev',
      openInNewTab: true,
      hidden: false
    },
    {
      id: 'pieklo_niebo',
      name: 'Piekło – Niebo',
      badge: 'Kreator Origami A4 • pieklo-niebo.pages.dev',
      shortDesc: 'Interaktywny projektant składanej karty origami typu piekło–niebo z arkusza A4 do wizytówki 85×55 mm z animacją 3D i wydrukiem PDF.',
      fullDesc: 'Składana wizytówka origami A4 → 85×55 mm: optyka pigmentów i diod (CMYK, RGBA, RYBA) oraz teologia Trójcy Świętej światła i ciemności, z interaktywną animacją składania 3D i gotowym wydrukiem PDF na pieklo-niebo.pages.dev.',
      imageUrl: piekloNieboMainImg,
      imageAlt: 'Piekło – Niebo — Kreator Origami A4 (pieklo-niebo.pages.dev)',
      color: '#6366f1',
      bgGradient: 'from-indigo-950/20 via-amber-900/10 to-transparent',
      qrId: 'qr_pieklo_niebo',
      externalUrl: 'https://pieklo-niebo.pages.dev',
      openInNewTab: true,
      hidden: false
    },
    {
      id: 'swiatynia',
      name: 'Świątynia',
      badge: 'Makiety 2D i 3D • temple365.pages.dev',
      shortDesc: 'Obejrzyj Nowe Jeruzalem i Świątynię Salomona w 3D — poznaj biblijne wymiary, rzuty oraz przekroje architektoniczne.',
      fullDesc: 'Jeruzalem • Makiety biblijne 2D i 3D (temple365.pages.dev): interaktywne wizualizacje 3D oraz precyzyjne rzuty i przekroje Nowego Jeruzalem i Świątyni Salomona wraz z wymiarami i opisami biblijnymi.',
      imageUrl: swiatyniaMainImg,
      imageAlt: 'Świątynia — Jeruzalem • Makiety biblijne 2D i 3D (temple365.pages.dev)',
      color: '#14675f',
      bgGradient: 'from-teal-950/25 via-amber-900/15 to-transparent',
      externalUrl: 'https://temple365.pages.dev',
      openInNewTab: true,
      hidden: false
    },
    {
      id: 'portal_embik365',
      name: 'Portal eMBiK365',
      badge: 'Wytyczne & Wizualizacja • Przestrzeń Spotkania',
      shortDesc: 'Opisane i zwizualizowane wytyczne dla Portalu eMBiK365 (Widoki na Raj – Przestrzeń Spotkania): 7 barw wspólnoty, mechanizm „Pielgrzym”, RODO i manifest.',
      fullDesc: 'Kompletna koncepcja i wizualizacja Portalu eMBiK365 — społeczności bez profili społecznościowych, opartej na zasadzie Privacy by Design (RODO), Siedmiu Barwach Misji, moderowanym kręgu dialogu wokół filmów, architekturze technicznej oraz manifeście wspólnoty.',
      imageUrl: widokiMisjaImg,
      imageAlt: 'Portal eMBiK365 — Widoki na Raj – Przestrzeń Spotkania',
      color: '#b99a53',
      bgGradient: 'from-amber-950/20 via-slate-900/15 to-transparent',
      hidden: false
    },
    {
      id: 'ksiazki_amazon',
      name: 'Książki: Widoki na Raj',
      badge: 'Kup na Amazon.pl • Druk & E-book',
      shortDesc: 'Oficjalna seria 7 publikacji „Widoki na Raj” na Amazon.pl (wersja skrócona, Tom 1, Tom 5 i 6 dostępne; Tom 2, 3 i 4 w przygotowaniu).',
      fullDesc: 'Seria 7 publikacji „Widoki na Raj” na Amazon.pl: Wersja skrócona, Tom 1 (Zima), Tom 5 (RHZ) i Tom 6 (Nowy RHZ) są już dostępne, a Tomy 2 (Wiosna), 3 (Lato) i 4 (Jesień) są w trakcie przygotowywania. Druk na żądanie i e-book na Amazon.pl.',
      imageUrl: okladkiKompletImg,
      imageAlt: 'Komplet okładek serii książek Widoki na Raj na Amazon.pl',
      color: '#ea580c',
      bgGradient: 'from-amber-950/20 via-orange-900/10 to-transparent',
      qrId: 'qr_ksiazki_amazon',
      externalUrl: 'https://www.amazon.pl/s?k=%22widoki+na+raj%22&__mk_pl_PL=%C3%85M%C3%85%C5%BD%C3%95%C3%91&crid=I13271BC0RVI&sprefix=widoki+na+raj+%2Caps%2C119&ref=nb_sb_noss_2',
      openInNewTab: true,
      hidden: false
    },
    {
      id: 'ebook_wnr',
      name: 'ebook WnR365',
      badge: 'Wydanie Książkowe Flipbook',
      shortDesc: 'Księga Widoki na Raj w formie bibliofilskiego e-booka z realistycznym przewracaniem stron.',
      fullDesc: 'Zbiór wpisów bloga WnR365 zebrany w elegancki tom z pergaminową fakturą kartek, spiset treści, zakładkami oraz opcją pobrania PDF/ePUB/docx do Amazon KDP i Empik.',
      imageUrl: wnrMainImg,
      imageAlt: 'Otwarty e-book Widoki na Raj (WnR365)',
      color: '#92400e',
      bgGradient: 'from-amber-950/20 via-amber-900/10 to-transparent',
      qrId: 'qr_ebook_wnr'
    },
    {
      id: 'ebook_rhz',
      name: 'ebook RHZ365',
      badge: 'Modlitewnik Flipbook',
      shortDesc: 'Różaniec Historii Zbawienia w formie oprawnego modlitewnika z kartkami.',
      fullDesc: 'Kompletny modlitewnik różańcowy w interfejsie książkowym. Umożliwia kontemplację tajemnic, czytanie rozważań i odmawianie różańca w skupieniu.',
      imageUrl: rhzMainImg,
      imageAlt: 'Modlitewnik różańcowy Różaniec Historii Zbawienia (RHZ365)',
      color: '#1e40af',
      bgGradient: 'from-blue-950/20 via-blue-900/10 to-transparent',
      qrId: 'qr_ebook_rhz'
    },
    {
      id: 'ebook_nowyrhz',
      name: 'ebook NowyRHZ365',
      badge: 'Nowy Modlitewnik Flipbook',
      shortDesc: 'Nowy Różaniec Historii Zbawienia (365 dni, 2 cykle i przerwy) w interfejsie książkowym.',
      fullDesc: 'Monumentalne wydanie Nowego Różańca Historii Zbawienia z 365 dniami kontemplacji (Cykl 1 i 2, Letnia i Adwentowa Przerwa). Zawiera 10 dopowiedzeń po słowie Jezus, czytania biblijne i modlitwy w formacie A5.',
      imageUrl: rhzMainImg,
      imageAlt: 'Nowy Modlitewnik różańcowy Nowy RHZ365',
      color: '#7c2d12',
      bgGradient: 'from-amber-950/20 via-orange-950/10 to-transparent',
      qrId: 'qr_ebook_nowyrhz'
    },
    {
      id: 'ebook_biblia',
      name: 'ebook Biblia365',
      badge: 'Księga Słowa Flipbook',
      shortDesc: 'Pismo Święte i Apokryfy w bibliofilskim wydaniu z przewracanymi kartami.',
      fullDesc: 'Monumentalna edycja czytań biblijnych w pergaminowym flipbooku. Czytaj Słowo Boże jak w wielkiej księdze klasztornej z zakładkami i notatkami.',
      imageUrl: bibliaMainImg,
      imageAlt: 'Grafika Główna ebook Biblia365',
      color: '#166534',
      bgGradient: 'from-green-950/20 via-green-900/10 to-transparent',
      qrId: 'qr_ebook_biblia',
      hidden: false
    },
    {
      id: 'bio365',
      name: 'Bio365',
      badge: 'Autobiografia Flipbook',
      shortDesc: 'Biografia – 365 dni wspomnień, miłości i świadectwa drogi małżeńskiej.',
      fullDesc: 'Osobiste świadectwo życia Dominika i jego ukochanej żony rozpisane na każdy dzień roku: wspólne chwile, przezwyciężane trudności, wdzięczność i Boże prowadzenie.',
      imageUrl: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=800&auto=format&fit=crop&q=80',
      imageAlt: 'Dłonie z obrączkami – Biografia małżeńska',
      color: '#9f1239',
      bgGradient: 'from-rose-950/20 via-rose-900/10 to-transparent',
      qrId: 'qr_bio365',
      hidden: true
    },
    {
      id: 'grafika',
      name: 'Galeria Zasobów & Media',
      badge: 'Galeria & Ilustracje',
      shortDesc: 'Materiały graficzne, ilustracje i zasoby opublikowane przez administratora.',
      fullDesc: 'Interaktywna galeria wszystkich ilustracji, okładek, grafik okolicznościowych i plików zasobów wgranych przez administratora z możliwością edycji opisów i przeglądania w pełnej rozdzielczości.',
      imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=800&auto=format&fit=crop&q=80',
      imageAlt: 'Galeria sztuki i ilustracji',
      color: '#c026d3',
      bgGradient: 'from-fuchsia-950/20 via-fuchsia-900/10 to-transparent',
      qrId: 'qr_grafika'
    },
    {
      id: 'radio',
      name: 'Radio 24/7 (4 Stacje)',
      badge: 'Radio Internetowe • Nadawanie 24/7',
      shortDesc: 'Wirtualny odbiornik radiowy 24/7 – 4 stacje w ciągłej pętli z lektorem AI.',
      fullDesc: 'Całodobowe radio internetowe z wirtualnym odbiornikiem radiowym. Nadaje w pętli 24/7 cztery stacje: nowyRHZ365 (365 dni), Widoki na Raj (365 dni), Biblia i Apokryfy (365 dni) oraz pierwotny RHZ (365 dni) z automatycznym lektorem mowy i odsłuchem w czasie rzeczywistym.',
      imageUrl: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800&auto=format&fit=crop&q=80',
      imageAlt: 'Radio Internetowe 24/7 – 4 Stacje na Żywo',
      color: '#e11d48',
      bgGradient: 'from-rose-950/20 via-rose-900/10 to-transparent',
      qrId: 'qr_radio',
      hidden: false
    },
    {
      id: 'wideo',
      name: 'Generator Wideo YouTube',
      badge: 'Studio Wideo • Eksport MP4',
      shortDesc: 'Generator gotowych filmów wideo MP4 na YouTube z lektorem AI, animacją koralików i napisami karaoke.',
      fullDesc: 'Twórz filmy wideo Full HD (1080p / 720p) z czarnym tłem, automatycznym lektorem mowy oraz zsynchronizowanymi napisami karaoke dla dowolnego dnia lub tajemnicy ze wszystkich 4 dzieł (Nowy RHZ, Widoki na Raj, Biblia i Apokryfy, RHZ 365).',
      imageUrl: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&auto=format&fit=crop&q=80',
      imageAlt: 'Generator wideo MP4 dla YouTube z napisami karaoke',
      color: '#dc2626',
      bgGradient: 'from-red-950/20 via-rose-900/10 to-transparent',
      qrId: 'qr_wideo',
      hidden: false
    },
    {
      id: 'ustawienia',
      name: 'Ustawienia & Aplikacje',
      badge: 'Natywne APK, iOS & PWA Offline',
      shortDesc: 'Pobierz aplikację na telefon Android (APK/AAB), iPhone/iPad (iOS) oraz komputer (PWA 100% offline).',
      fullDesc: 'Centrum instalacji i konfiguracji aplikacji na dowolnym urządzeniu: pobieranie plików APK i AAB na smartfony z systemem Android, instrukcja instalacji na iPhone i iPad (iOS Web Clip / IPA), instalacja PWA na komputerze oraz konfiguracja motywu nocnego, czcionki i lektora.',
      imageUrl: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&auto=format&fit=crop&q=80',
      imageAlt: 'Instalacja aplikacji Droga365 na smartfonie, tablecie i komputerze',
      color: '#0284c7',
      bgGradient: 'from-sky-950/20 via-blue-900/10 to-transparent',
      qrId: 'qr_ustawienia',
      hidden: false
    }
  ]
};

export function compressImageFile(file: File, maxWidth = 1200, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Nie można odczytać pliku graficznego.'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Nieprawidłowy format obrazu.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/webp', quality);
        resolve(compressed);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadImageFileToServer(file: File): Promise<string> {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', file.name);
    formData.append('sectionId', 'info365');
    
    const res = await fetch('/api/upload-file', {
      method: 'POST',
      body: formData
    });

    if (res.ok) {
      const data = await res.json();
      if (data.url) {
        return data.url;
      }
    }
  } catch (err) {
    console.warn('Server upload endpoint not available, falling back to local compression:', err);
  }

  return compressImageFile(file);
}

const STORAGE_KEY = 'drogowskazy_home_config';

export function getHomePageConfig(): HomePageConfig {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      const showcases = DEFAULT_HOME_PAGE_CONFIG.showcases.map(def => {
        const found = (parsed.showcases || []).find((s: any) => s.id === def.id);
        const isOldUnsplash = typeof found?.imageUrl === 'string' && (found.imageUrl.includes('unsplash.com') || !found.imageUrl);
        const imageUrl = (isOldUnsplash || def.id === 'peligrim365') ? def.imageUrl : (found?.imageUrl || def.imageUrl);
        const isPublicSection = ['wnr365', 'rhz365', 'nowyRHZ', 'pompejanka', 'biblia365', 'biblia365plan', 'langusta_plan', 'szlaki_biblijne', 'polecane_slowo', 'peligrim365', 'widoki_peligrim', 'msza', 'liturgia', 'spowiedz', 'pieklo_niebo', 'swiatynia', 'portal_embik365', 'histada', 'alexplayer', 'ebook_wnr', 'ebook_rhz', 'ebook_nowyrhz', 'ebook_biblia', 'info365', 'grafika', 'radio', 'wideo'].includes(def.id as string);
        const hidden = isPublicSection ? false : (found?.hidden !== undefined ? found.hidden : Boolean(def.hidden));
        const rawExtUrl = def.externalUrl || found?.externalUrl;
        const externalUrl = def.id === 'histada' ? undefined : (def.id === 'peligrim365' ? 'https://peligrim365.pages.dev' : (def.id === 'widoki_peligrim' ? 'https://widoki.pages.dev' : (def.id === 'swiatynia' ? 'https://temple365.pages.dev' : (def.id === 'liturgia' ? 'https://liturgia-biq.pages.dev/' : (def.id === 'pompejanka' ? 'https://rosa-pomp.pages.dev/' : (def.id === 'langusta_plan' ? 'https://langusta.pages.dev' : (def.id === 'spowiedz' ? 'https://spowiedz.pages.dev' : rawExtUrl)))))));
        const openInNewTab = def.openInNewTab !== undefined ? def.openInNewTab : found?.openInNewTab;
        return found ? { ...def, ...found, imageUrl, hidden, externalUrl, openInNewTab } : { ...def, hidden: isPublicSection ? false : Boolean(def.hidden) };
      });
      
      const oldIntro = localStorage.getItem('drogowskazy_info365_intro');
      
      const isOldDefaultHero = !parsed.heroImageUrl || parsed.heroImageUrl.includes('jezus-main');
      const heroImageUrl = isOldDefaultHero ? widokiMisjaImg : (parsed.heroImageUrl || widokiMisjaImg);

      return {
        heroTitle: parsed.heroTitle || DEFAULT_HOME_PAGE_CONFIG.heroTitle,
        heroSubtitle: parsed.heroSubtitle || DEFAULT_HOME_PAGE_CONFIG.heroSubtitle,
        heroImageUrl,
        introHtml: parsed.introHtml || oldIntro || DEFAULT_HOME_PAGE_CONFIG.introHtml,
        showcases
      };
    }
  } catch (err) {
    console.error('Error reading home page config:', err);
  }

  const oldIntro = localStorage.getItem('drogowskazy_info365_intro');
  if (oldIntro) {
    return {
      ...DEFAULT_HOME_PAGE_CONFIG,
      introHtml: oldIntro
    };
  }

  return DEFAULT_HOME_PAGE_CONFIG;
}

export async function saveHomePageConfig(config: HomePageConfig, syncToRemote = true): Promise<boolean> {
  try {
    const jsonStr = JSON.stringify(config);
    localStorage.setItem(STORAGE_KEY, jsonStr);
    if (config.introHtml) {
      localStorage.setItem('drogowskazy_info365_intro', config.introHtml);
    }
    window.dispatchEvent(new CustomEvent('drogowskazy_home_config_updated', { detail: config }));

    if (syncToRemote) {
      // Send to dev server / Cloudflare API for persistence & GitHub auto-sync
      try {
        let ghConfig: any = null;
        try {
          const savedGh = localStorage.getItem('drogowskazy_github_config');
          if (savedGh) ghConfig = JSON.parse(savedGh);
        } catch {}

        await fetch('/api/entries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            key: 'drogowskazy_home_config',
            entry: { homeConfig: config, title: 'Konfiguracja Strony Startowej Info365' },
            githubConfig: ghConfig?.token ? ghConfig : undefined
          })
        });
      } catch (apiErr) {
        console.warn('API sync for homeConfig failed, saved locally:', apiErr);
      }
    }
    return true;
  } catch (err: any) {
    console.error('Error saving home page config:', err);
    alert('Błąd zapisu strony startowej. Zdjęcie jest zbyt duże. Prosimy wgrać je ponownie.');
    return false;
  }
}

export function resetHomePageConfig(): HomePageConfig {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('drogowskazy_info365_intro');
    window.dispatchEvent(new CustomEvent('drogowskazy_home_config_updated', { detail: DEFAULT_HOME_PAGE_CONFIG }));
  } catch {}
  return DEFAULT_HOME_PAGE_CONFIG;
}
