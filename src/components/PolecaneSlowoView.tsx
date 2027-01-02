import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Compass,
  ExternalLink,
  Globe,
  GraduationCap,
  Map,
  Mic,
  ScrollText,
  Search,
  Sparkles,
  X,
  Youtube,
} from 'lucide-react';
import { AppTheme, SectionId, SectionMeta } from '../types';
import { SectionGuidePlayerBar } from './SectionGuidePlayerBar';
import polecaneSlowoImg from '../pliki/polecane-slowo-main.svg';

export type SpeakerCategory =
  | 'all'
  | 'kaznodzieje'
  | 'biblisci'
  | 'katechizm'
  | 'teologia'
  | 'patrystyka'
  | 'nauka_filozofia'
  | 'duchowosc';

export interface RecommendedSpeaker {
  id: string;
  name: string;
  initials: string;
  role: string;
  project: string;
  focusWork?: string;
  description: string;
  tags: string[];
  categories: Exclude<SpeakerCategory, 'all'>[];
  youtubeUrl: string;
  youtubeLabel?: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
  internalSectionId?: SectionId;
  internalLabel?: string;
  accentBg: string;
  accentText: string;
}

export const RECOMMENDED_SPEAKERS: RecommendedSpeaker[] = [
  {
    id: 'adam-szustak',
    name: 'o. Adam Szustak OP',
    initials: 'AS',
    role: 'Kaznodzieja · Dominikanin',
    project: 'Langusta na Palmie',
    focusWork: 'Pismo Święte i komentarze codzienne',
    description:
      'Jeden z najbardziej rozpoznawalnych polskich kaznodziejów internetowych. Prowadzi codzienne czytanie i przystępny komentarz do Pisma Świętego, rekolekcje oraz serie duchowe budujące żywą relację ze Słowem.',
    tags: ['Czytanie Biblii', 'Rekolekcje', 'Duchowość'],
    categories: ['kaznodzieje', 'duchowosc'],
    youtubeUrl: 'https://www.youtube.com/@Langustanapalmie',
    internalSectionId: 'langusta_plan',
    internalLabel: 'Otwórz Langusta Plan',
    accentBg: 'from-amber-600 to-orange-700',
    accentText: 'text-amber-700 dark:text-amber-300',
  },
  {
    id: 'remi-reclaw',
    name: 'o. Remigiusz „Remi” Recław SJ',
    initials: 'RR',
    role: 'Kaznodzieja · Jezuita',
    project: 'Remi Recław · Mocni w Duchu',
    focusWork: 'Ewangelia i rozeznawanie ignacjańskie',
    description:
      'Jezuita, duszpasterz i rekolekcjonista związany ze wspólnotą Mocni w Duchu w Łodzi. Dzieli się żywym komentarzem do Ewangelii, nauką modlitwy Słowem Bożym i praktycznym rozeznawaniem duchowym.',
    tags: ['Ewangelia', 'Modlitwa Słowem', 'Rozeznawanie'],
    categories: ['kaznodzieje', 'duchowosc'],
    youtubeUrl: 'https://www.youtube.com/@RemiReclaw',
    secondaryUrl: 'https://www.youtube.com/@MocniwDuchu',
    secondaryLabel: 'Mocni w Duchu',
    accentBg: 'from-emerald-600 to-teal-700',
    accentText: 'text-emerald-700 dark:text-emerald-300',
  },
  {
    id: 'marcin-majewski',
    name: 'dr hab. Marcin Majewski',
    initials: 'MM',
    role: 'Biblista · Hebraista (UPJPII / UJ)',
    project: 'Biblia oczami biblisty',
    focusWork: 'Stary Testament i język hebrajski',
    description:
      'Wykładowca akademicki, hebraista i autor cenionych książek biblijnych. Przystępnie wyjaśnia kontekst historyczno-kulturowy, język hebrajski i głębię Starego Testamentu bez uproszczeń.',
    tags: ['Egzegeza', 'Język hebrajski', 'Stary Testament'],
    categories: ['biblisci', 'teologia'],
    youtubeUrl: 'https://www.youtube.com/@Marcin.Majewski',
    accentBg: 'from-sky-600 to-indigo-700',
    accentText: 'text-sky-700 dark:text-sky-300',
  },
  {
    id: 'wojciech-wegrzyniak',
    name: 'ks. dr hab. Wojciech Węgrzyniak',
    initials: 'WW',
    role: 'Biblista · Kaznodzieja (UPJPII)',
    project: 'Wojciech Węgrzyniak · Damy z Bogiem radę',
    focusWork: 'Psalmy i czytania dnia',
    description:
      'Biblista specjalizujący się w Starym Testamencie i Psalmach. Jego krótkie komentarze do czytań dnia łączą solidną wiedzę egzegetyczną z realizmem codziennego życia i humorem.',
    tags: ['Czytania dnia', 'Psalmy', 'Stary Testament'],
    categories: ['biblisci', 'kaznodzieje'],
    youtubeUrl: 'https://www.youtube.com/@wojciechwegrzyniak1973',
    secondaryUrl: 'https://wegrzyniak.com',
    secondaryLabel: 'wegrzyniak.com',
    accentBg: 'from-amber-700 to-yellow-700',
    accentText: 'text-amber-700 dark:text-amber-300',
  },
  {
    id: 'waldemar-chrostowski',
    name: 'ks. prof. Waldemar Chrostowski',
    initials: 'WC',
    role: 'Biblista · Teolog (Nagroda Ratzingera)',
    project: 'Ks. Prof. Waldemar Chrostowski – Nauczanie',
    focusWork: 'Teologia biblijna Starego Testamentu',
    description:
      'Wybitny polski biblista, profesor teologii i laureat Nagrody Ratzingera. Publikuje obszerne wykłady o teologii biblijnej, Starym Testamencie, dialogu i historii Ziemi Świętej.',
    tags: ['Teologia biblijna', 'Stary Testament', 'Ziemia Święta'],
    categories: ['biblisci', 'teologia'],
    youtubeUrl: 'https://www.youtube.com/@ChrostowskiNauczanie',
    accentBg: 'from-stone-600 to-amber-800',
    accentText: 'text-stone-700 dark:text-amber-200',
  },
  {
    id: 'mariusz-rosik',
    name: 'ks. prof. Mariusz Rosik',
    initials: 'MR',
    role: 'Biblista · Teolog Nowego Testamentu (PWT)',
    project: 'Mariusz Rosik',
    focusWork: 'Nowy Testament i świat Jezusa',
    description:
      'Profesor Papieskiego Wydziału Teologicznego we Wrocławiu. Prowadzi wykłady z egzegezy Nowego Testamentu, świata Jezusa, Ewangelii oraz listów św. Pawła z szerokim tłem starożytnym.',
    tags: ['Nowy Testament', 'Świat Jezusa', 'Listy św. Pawła'],
    categories: ['biblisci', 'teologia'],
    youtubeUrl: 'https://www.youtube.com/@mariuszrosik7663',
    accentBg: 'from-blue-600 to-cyan-700',
    accentText: 'text-blue-700 dark:text-cyan-300',
  },
  {
    id: 'tomasz-nowak',
    name: 'o. Tomasz Nowak OP',
    initials: 'TN',
    role: 'Kaznodzieja · Dominikanin',
    project: 'Strefa Wodza',
    focusWork: 'Ewangelia i duchowość codzienności',
    description:
      'Wędrowny kaznodzieja dominikański, autor książek i konferencji. W „Strefie Wodza” w spokojnym, uważnym stylu komentuje Ewangelię i pomaga odnajdywać sens wiary w codzienności.',
    tags: ['Kazania', 'Ewangelia', 'Wiara w codzienności'],
    categories: ['kaznodzieje', 'duchowosc'],
    youtubeUrl: 'https://www.youtube.com/@STREFAWODZA',
    accentBg: 'from-rose-600 to-amber-700',
    accentText: 'text-rose-700 dark:text-rose-300',
  },
  {
    id: 'krzysztof-poroslo',
    name: 'ks. dr Krzysztof Porosło',
    initials: 'KP',
    role: 'Teolog · Liturgista',
    project: 'Baptysterium · Milczące Słowo',
    focusWork: 'Liturgia, Eucharystia i sakramenty',
    description:
      'Teolog i liturgista z Krakowa, znany z jasnych i głębokich komentarzy o Eucharystii, roku liturgicznym oraz sakramentach. Łączy rzetelną teologię z żywym duszpasterstwem.',
    tags: ['Teologia liturgii', 'Eucharystia', 'Mistagogia'],
    categories: ['teologia', 'kaznodzieje'],
    youtubeUrl: 'https://www.youtube.com/@xporoslo',
    secondaryUrl: 'https://www.baptysterium.pl',
    secondaryLabel: 'baptysterium.pl',
    accentBg: 'from-violet-600 to-purple-800',
    accentText: 'text-violet-700 dark:text-violet-300',
  },
  {
    id: 'krzysztof-wons',
    name: 'ks. dr Krzysztof Wons SDS',
    initials: 'KW',
    role: 'Teolog duchowości · Kierownik duchowy',
    project: 'Centrum Formacji Duchowej (CFD Kraków)',
    focusWork: 'Lectio Divina i cisza',
    description:
      'Dyrektor Centrum Formacji Duchowej Salwatorianów w Krakowie. Mistrz wprowadzenia w modlitwę lectio divina, rozeznawanie duchowe, milczenie oraz głębokie słuchanie Słowa Bożego.',
    tags: ['Lectio Divina', 'Modlitwa Słowem', 'Cisza'],
    categories: ['duchowosc', 'teologia'],
    youtubeUrl: 'https://www.youtube.com/@cfd_krakow',
    secondaryUrl: 'https://cfd.sds.pl',
    secondaryLabel: 'cfd.sds.pl',
    accentBg: 'from-teal-600 to-emerald-800',
    accentText: 'text-teal-700 dark:text-teal-300',
  },
  {
    id: 'michal-legan',
    name: 'o. Michał Legan OSPPE',
    initials: 'ML',
    role: 'Kaznodzieja · Paulin · Teolog',
    project: 'Kilka słów o Słowie',
    focusWork: 'Ewangelia i teologia kultury',
    description:
      'Paulin, teolog i medioznawca z Jasnej Góry. W cyklu „Kilka słów o Słowie” oraz homiliach łączy wrażliwość kulturową i literacką z klarownym przesłaniem Ewangelii.',
    tags: ['Ewangelia', 'Teologia i kultura', 'Homilie'],
    categories: ['kaznodzieje', 'teologia'],
    youtubeUrl: 'https://www.youtube.com/@MichalLegan',
    accentBg: 'from-indigo-600 to-sky-700',
    accentText: 'text-indigo-700 dark:text-indigo-300',
  },
  {
    id: 'grzegorz-rys',
    name: 'kard. Grzegorz Ryś',
    initials: 'GR',
    role: 'Teolog · Historyk Kościoła · Kaznodzieja',
    project: 'kard. Grzegorz Ryś official',
    focusWork: 'Historia Kościoła i Ojcowie Kościoła',
    description:
      'Historyk Kościoła i ceniony kaznodzieja. Jego homilie, rekolekcje i refleksje sięgają do źródeł biblijnych oraz Ojców Kościoła, ukazując żywą Ewangelię dla współczesnego człowieka.',
    tags: ['Historia Kościoła', 'Homilie', 'Ojcowie Kościoła'],
    categories: ['kaznodzieje', 'patrystyka', 'teologia'],
    youtubeUrl: 'https://www.youtube.com/@abp_GrzegorzRys_official',
    accentBg: 'from-red-700 to-rose-800',
    accentText: 'text-red-700 dark:text-rose-300',
  },
  {
    id: 'jacek-salij',
    name: 'o. prof. Jacek Salij OP',
    initials: 'JS',
    role: 'Teolog dogmatyczny · Dominikanin',
    project: 'Wykłady teologiczne i „W drodze”',
    focusWork: 'Dogmatyka i nauczanie Kościoła',
    description:
      'Wybitny teolog dogmatyczny, autor klasycznych książek odpowiadających na najtrudniejsze pytania o wiarę, moralność i Pismo Święte z niezwykłą precyzją, spokojem i jasnością.',
    tags: ['Dogmatyka', 'Pytania o wiarę', 'Pismo Święte'],
    categories: ['teologia', 'katechizm'],
    youtubeUrl:
      'https://www.youtube.com/results?search_query=o.+Jacek+Salij+OP+teologia+Biblia',
    youtubeLabel: 'Szukaj na YouTube',
    secondaryUrl: 'https://wdrodze.pl',
    secondaryLabel: 'wdrodze.pl',
    accentBg: 'from-slate-600 to-stone-800',
    accentText: 'text-slate-700 dark:text-slate-300',
  },

  // --- Katechizm Kościoła Katolickiego (KKK) & Doktryna ---
  {
    id: 'prawie-moraly-kkk',
    name: 'Prawie Morały — Katechizm numer po numerze',
    initials: 'PM',
    role: 'Komentarz do KKK · Seria katechetyczna',
    project: 'Prawie Morały',
    focusWork: 'Katechizm Kościoła Katolickiego',
    description:
      'Jeden z najbardziej systematycznych polskich projektów wideo omawiających Katechizm Kościoła Katolickiego numer po numerze — przystępnym językiem, z odniesieniami do codziennego życia.',
    tags: ['KKK numer po numerze', 'Credo i sakramenty', 'Katecheza'],
    categories: ['katechizm', 'teologia'],
    youtubeUrl: 'https://www.youtube.com/@Prawiemoraly',
    accentBg: 'from-amber-600 to-yellow-700',
    accentText: 'text-amber-700 dark:text-amber-300',
  },
  {
    id: 'misericordia-fundamenty',
    name: 'Telewizja Misericordia — „Fundamenty Wiary”',
    initials: 'TM',
    role: 'Katecheza dogmatyczna · Wykłady KKK',
    project: 'TvMisericordiaPL',
    focusWork: 'Katechizm Kościoła Katolickiego',
    description:
      'Obszerne wykłady i katechezy dogmatyczne w ramach cyklu „Fundamenty Wiary”, prowadzące blok po bloku przez kolejne numery Katechizmu Kościoła Katolickiego i doktrynę Kościoła.',
    tags: ['Katechizm (KKK)', 'Fundamenty Wiary', 'Doktryna'],
    categories: ['katechizm', 'teologia'],
    youtubeUrl: 'https://www.youtube.com/@TvMisericordiaPL',
    accentBg: 'from-rose-700 to-red-800',
    accentText: 'text-rose-700 dark:text-rose-300',
  },
  {
    id: 'opactwo-tyniec',
    name: 'Opactwo Benedyktynów w Tyńcu',
    initials: 'OB',
    role: 'Monastycyzm · Liturgia i KKK',
    project: 'Opactwo Benedyktynów · Tyniec',
    focusWork: 'KKK, Liturgia i Ojcowie Pustyni',
    description:
      'Konferencje i wykłady mnichów benedyktyńskich poświęcone czytaniu Katechizmu Kościoła Katolickiego w kluczu liturgicznym, tradycji Ojców Pustyni oraz modlitwy kontemplacyjnej.',
    tags: ['KKK i liturgia', 'Ojcowie Pustyni', 'Monastycyzm'],
    categories: ['katechizm', 'duchowosc', 'patrystyka'],
    youtubeUrl: 'https://www.youtube.com/@OpactwoBenedyktynow',
    secondaryUrl: 'https://tyniec.benedyktyni.pl',
    secondaryLabel: 'tyniec.benedyktyni.pl',
    accentBg: 'from-stone-700 to-emerald-900',
    accentText: 'text-emerald-800 dark:text-emerald-300',
  },

  // --- Teologia dogmatyczna, tomizm i dzieła ---
  {
    id: 'grzegorz-strzelczyk',
    name: 'ks. dr hab. Grzegorz Strzelczyk',
    initials: 'GS',
    role: 'Teolog dogmatyczny · UŚ',
    project: 'Teologia z Katowic',
    focusWork: 'Dogmatyka i Katechizm (KKK)',
    description:
      'Chrystolog i wykładowca teologii dogmatycznej. W cyklu „Teologia z Katowic” oraz licznych debatach w przejrzysty, rzetelny sposób tłumaczy dogmaty wiary i nauczanie Katechizmu.',
    tags: ['Chrystologia', 'Dogmatyka', 'Teologia z Katowic'],
    categories: ['teologia', 'katechizm'],
    youtubeUrl: 'https://www.youtube.com/@grzegorz.strzelczyk',
    accentBg: 'from-sky-700 to-blue-800',
    accentText: 'text-sky-700 dark:text-sky-300',
  },
  {
    id: 'instytut-tomistyczny',
    name: 'Instytut Tomistyczny & o. dr hab. Tomasz Gałuszka OP',
    initials: 'IT',
    role: 'Tomizm · Teologia klasyczna · Historia',
    project: 'Instytut Tomistyczny · Dominikanie',
    focusWork: 'Suma Teologiczna św. Tomasza',
    description:
      'Wykłady otwarte i serie poświęcone myśli św. Tomasza z Akwinu (w tym Opera Omnia), teologii piękna, filozofii klasycznej oraz harmonii między wiarą i rozumem.',
    tags: ['Św. Tomasz z Akwinu', 'Tomizm', 'Filozofia klasyczna'],
    categories: ['teologia', 'patrystyka', 'nauka_filozofia'],
    youtubeUrl: 'https://www.youtube.com/@instytuttomistyczny5810',
    secondaryUrl: 'https://www.youtube.com/@dominikanieplportal',
    secondaryLabel: 'dominikanie.pl',
    accentBg: 'from-neutral-700 to-amber-800',
    accentText: 'text-amber-800 dark:text-amber-300',
  },
  {
    id: 'wozniak-kupczak',
    name: 'ks. prof. Robert Woźniak & o. prof. Jarosław Kupczak OP',
    initials: 'WK',
    role: 'Dogmatyka · Antropologia · Teologia Ciała',
    project: 'Akademia Katolicka · Wykłady teologiczne',
    focusWork: 'Dogmaty i Teologia Ciała',
    description:
      'Wybitni polscy teolodzy zajmujący się trynitologią, dogmatyką oraz antropologią chrześcijańską i nauczaniem św. Jana Pawła II (encykliki, katechezy o Teologii Ciała).',
    tags: ['Dogmaty po ludzku', 'Teologia Ciała', 'Jan Paweł II'],
    categories: ['teologia', 'katechizm'],
    youtubeUrl: 'https://www.youtube.com/@pwtwwarszawa',
    youtubeLabel: 'Akademia Katolicka',
    secondaryUrl:
      'https://www.youtube.com/results?search_query=ks.+Robert+Wo%C5%BAniak+o.+Jaros%C5%82aw+Kupczak+teologia',
    secondaryLabel: 'Wykłady YT',
    accentBg: 'from-purple-700 to-indigo-800',
    accentText: 'text-purple-700 dark:text-purple-300',
  },

  // --- Patrystyka i wczesne chrześcijaństwo ---
  {
    id: 'marek-starowieyski',
    name: 'ks. prof. Marek Starowieyski',
    initials: 'MS',
    role: 'Patrolog · Historyk wczesnego Kościoła',
    project: 'Wykłady patrystyczne i apokryfy',
    focusWork: 'Ojcowie Kościoła i Apokryfy',
    description:
      'Jeden z najwybitniejszych polskich patrologów i tłumaczy literatury wczesnochrześcijańskiej oraz apokryfów. Jego wykłady odkrywają korzenie tradycji biblijnej i pierwszych wieków Kościoła.',
    tags: ['Patrystyka', 'Ojcowie Kościoła', 'Apokryfy'],
    categories: ['patrystyka', 'biblisci'],
    youtubeUrl:
      'https://www.youtube.com/results?search_query=ks.+prof.+Marek+Starowieyski+Ojcowie+Ko%C5%9Bcio%C5%82a+wyk%C5%82ad',
    youtubeLabel: 'Wykłady na YouTube',
    accentBg: 'from-amber-800 to-stone-800',
    accentText: 'text-amber-800 dark:text-amber-300',
  },
  {
    id: 'jozef-naumowicz',
    name: 'ks. prof. Józef Naumowicz',
    initials: 'JN',
    role: 'Patrolog · Bizantynolog (UKSW)',
    project: 'Historia wczesnego chrześcijaństwa',
    focusWork: 'Filokalia i wczesne chrześcijaństwo',
    description:
      'Specjalista w zakresie literatury wczesnochrześcijańskiej, Bizancjum, duchowości Filokalii, teologii ikon oraz historycznych początków świąt chrześcijańskich.',
    tags: ['Bizancjum', 'Filokalia i ikony', 'Wczesny Kościół'],
    categories: ['patrystyka', 'duchowosc'],
    youtubeUrl:
      'https://www.youtube.com/results?search_query=ks.+prof.+J%C3%B3zef+Naumowicz+patrystyka+wyk%C5%82ad',
    youtubeLabel: 'Wykłady na YouTube',
    accentBg: 'from-cyan-700 to-teal-800',
    accentText: 'text-cyan-700 dark:text-cyan-300',
  },

  // --- Szkoła biblijna KUL ---
  {
    id: 'wrobel-witczyk',
    name: 'ks. prof. Mirosław Wróbel & ks. prof. Henryk Witczyk',
    initials: 'WW',
    role: 'Bibliści · Szkoła Biblijna KUL',
    project: 'Instytut Nauk Biblijnych KUL',
    focusWork: 'Biblia Aramejska · KUL',
    description:
      'Czołowi polscy bibliści KUL (m.in. autorzy przekładu Biblii Aramejskiej oraz członkowie Papieskiej Komisji Biblijnej). Wyjaśniają teologię Nowego Testamentu, judaizm biblijny i egzegezę.',
    tags: ['Biblia Aramejska', 'Egzegeza KUL', 'Teologia biblijna'],
    categories: ['biblisci', 'teologia'],
    youtubeUrl:
      'https://www.youtube.com/results?search_query=ks.+Miros%C5%82aw+Wr%C3%B3bel+ks.+Henryk+Witczyk+Biblia+KUL',
    youtubeLabel: 'Wykłady na YouTube',
    accentBg: 'from-emerald-700 to-green-800',
    accentText: 'text-emerald-700 dark:text-emerald-300',
  },

  // --- Nauka, Filozofia i Apologetyka ---
  {
    id: 'michal-heller',
    name: 'ks. prof. Michał Heller & Copernicus Center',
    initials: 'MH',
    role: 'Kosmolog · Filozof · Teolog (Nagroda Templetona)',
    project: 'Copernicus Center',
    focusWork: 'Nauka, Kosmologia i Teologia',
    description:
      'Światowej sławy kosmolog i teolog oraz założone przez niego Centrum Kopernika. Czołowe polskie miejsce dialogu między fizyką, kosmologią i teorią ewolucji a filozofią i wiarą.',
    tags: ['Nauka a wiara', 'Kosmologia', 'Teologia stworzenia'],
    categories: ['nauka_filozofia', 'teologia'],
    youtubeUrl: 'https://www.youtube.com/@CopernicusCenter',
    secondaryUrl: 'https://copernicuscenter.edu.pl',
    secondaryLabel: 'copernicuscenter.edu.pl',
    accentBg: 'from-indigo-700 to-slate-800',
    accentText: 'text-indigo-700 dark:text-indigo-300',
  },
  {
    id: 'krzysztof-meissner',
    name: 'prof. Krzysztof Meissner',
    initials: 'KM',
    role: 'Fizyk teoretyczny (UW)',
    project: 'Profesor Krzysztof A. Meissner',
    focusWork: 'Fizyka a wiara w Stwórcę',
    description:
      'Wybitny fizyk teoretyczny i popularyzator nauki. W przystępnych wykładach ukazuje racjonalność praw przyrody, kosmologię oraz głęboką zgodność rzetelnej nauki z wiarą w Boga Stwórcę.',
    tags: ['Fizyka i wiara', 'Kosmologia', 'Rozum i Stwórca'],
    categories: ['nauka_filozofia'],
    youtubeUrl: 'https://www.youtube.com/@krzysztofmeissner17',
    accentBg: 'from-blue-700 to-indigo-900',
    accentText: 'text-blue-700 dark:text-blue-300',
  },
  {
    id: 'wojtysiak-artemiuk',
    name: 'prof. Jacek Wojtysiak & ks. dr hab. Przemysław Artemiuk',
    initials: 'WA',
    role: 'Filozofia Boga · Teologia fundamentalna · Apologetyka',
    project: 'Bóg na logikę & Nowa apologetyka',
    focusWork: 'Filozofia Boga i Apologetyka',
    description:
      'Filozof z KUL (autor „Bóg na logikę”) oraz teolog fundamentalny UKSW. Odpowiadają na współczesne pytania o istnienie Boga, racjonalność wiary i historyczność Zmartwychwstania.',
    tags: ['Bóg na logikę', 'Apologetyka', 'Teologia fundamentalna'],
    categories: ['nauka_filozofia', 'teologia'],
    youtubeUrl:
      'https://www.youtube.com/results?search_query=prof.+Jacek+Wojtysiak+ks.+Przemys%C5%82aw+Artemiuk+apologetyka+filozofia+Boga',
    youtubeLabel: 'Wykłady na YouTube',
    secondaryUrl: 'https://www.youtube.com/@PerspektywyWiary',
    secondaryLabel: 'Perspektywy Wiary',
    accentBg: 'from-teal-700 to-cyan-800',
    accentText: 'text-teal-700 dark:text-cyan-300',
  },
];

interface FilterDef {
  id: SpeakerCategory;
  label: string;
  shortLabel: string;
}

const FILTERS: FilterDef[] = [
  { id: 'all', label: 'Wszystkie', shortLabel: 'Wszystkie' },
  { id: 'kaznodzieje', label: 'Kaznodzieje', shortLabel: 'Kaznodzieje' },
  { id: 'biblisci', label: 'Bibliści', shortLabel: 'Bibliści' },
  { id: 'katechizm', label: 'Katechizm (KKK)', shortLabel: 'KKK' },
  { id: 'teologia', label: 'Teologia & Dzieła', shortLabel: 'Teologia' },
  { id: 'patrystyka', label: 'Patrystyka & Historia', shortLabel: 'Patrystyka' },
  { id: 'nauka_filozofia', label: 'Nauka, Filozofia & Apologetyka', shortLabel: 'Nauka i Filozofia' },
  { id: 'duchowosc', label: 'Duchowość & Lectio Divina', shortLabel: 'Duchowość' },
];

const PRIMARY_SOURCES = [
  {
    title: 'Katechizm Kościoła Katolickiego (KKK)',
    subtitle: 'Pełny tekst polski online',
    desc: 'Cztery części oficjalnego wykładu wiary: Wyznanie wiary, Celebracja misterium (sakramenty), Życie w Chrystusie oraz Modlitwa chrześcijańska.',
    url: 'https://www.katechizm.opoka.org.pl',
    linkLabel: 'katechizm.opoka.org.pl',
  },
  {
    title: 'Stolica Apostolska i Sobór Watykański II',
    subtitle: 'Dokumenty Magisterium',
    desc: 'Encykliki papieskie, konstytucje dogmatyczne i duszpasterskie Soboru Watykańskiego II oraz dokumenty nauczania Kościoła.',
    url: 'https://www.vatican.va',
    linkLabel: 'vatican.va',
  },
  {
    title: 'Biblia Tysiąclecia online',
    subtitle: 'Pełny polski przekład Pisma Świętego',
    desc: 'Klasyczne wydanie Starego i Nowego Testamentu z przypisami i odnośnikami do szybkiego sprawdzania cytatów w wykładach.',
    url: 'https://biblia.deon.pl',
    linkLabel: 'biblia.deon.pl',
  },
];

interface Props {
  section?: SectionMeta;
  currentLang?: string;
  theme?: AppTheme;
  onSelectSection: (id: SectionId) => void;
  onOpenLectorModal?: () => void;
}

export const PolecaneSlowoView: React.FC<Props> = ({
  currentLang = 'pl',
  onSelectSection,
  onOpenLectorModal,
}) => {
  const [activeCategory, setActiveCategory] = useState<SpeakerCategory>('all');
  const [query, setQuery] = useState('');

  const categoryCounts = useMemo(() => {
    const counts: Record<SpeakerCategory, number> = {
      all: RECOMMENDED_SPEAKERS.length,
      kaznodzieje: 0,
      biblisci: 0,
      katechizm: 0,
      teologia: 0,
      patrystyka: 0,
      nauka_filozofia: 0,
      duchowosc: 0,
    };
    RECOMMENDED_SPEAKERS.forEach((sp) => {
      sp.categories.forEach((cat) => {
        counts[cat] += 1;
      });
    });
    return counts;
  }, []);

  const filteredSpeakers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return RECOMMENDED_SPEAKERS.filter((sp) => {
      const matchesCat =
        activeCategory === 'all' || sp.categories.includes(activeCategory);
      if (!matchesCat) return false;
      if (!normalizedQuery) return true;
      const haystack = [
        sp.name,
        sp.role,
        sp.project,
        sp.focusWork || '',
        sp.description,
        ...sp.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [activeCategory, query]);

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-6 animate-fade-in">
      {/* Hero section */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--c-border)] bg-[var(--c-surface)] shadow-sm">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-transparent to-emerald-600/10 pointer-events-none" />
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 sm:p-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--c-accent-soft)] border border-[var(--c-border)] text-xs font-bold text-[var(--c-accent)]">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Słowo &amp; Czytania · Polecane</span>
            </div>

            <h1 className="font-heading-cinzel text-2xl sm:text-3xl lg:text-4xl font-bold text-[var(--c-text)] leading-tight">
              Kaznodzieje, bibliści, teolodzy i specjaliści
            </h1>

            <p className="text-sm sm:text-base text-[var(--c-text-soft)] leading-relaxed max-w-2xl">
              Przekrojowy przewodnik po sprawdzonych polskich autorach i ośrodkach
              komentujących Pismo Święte, <strong>Katechizm Kościoła Katolickiego (KKK)</strong>,
              dogmatykę, Sumę Teologiczną, patrystykę oraz dialog nauki, filozofii i wiary.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-2.5 text-xs font-semibold text-[var(--c-text-soft)]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--c-bg)] border border-[var(--c-border)]">
                <Mic className="w-3.5 h-3.5 text-[var(--c-accent)]" />
                {RECOMMENDED_SPEAKERS.length} polecanych głosów i ośrodków
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--c-bg)] border border-[var(--c-border)]">
                <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Biblia · Katechizm (KKK) · Dogmatyka · Patrystyka · Nauka i Wiara
              </span>
            </div>

            <div className="pt-2">
              <SectionGuidePlayerBar
                sectionId="polecane_slowo"
                onOpenLectorModal={onOpenLectorModal}
                currentLang={currentLang}
                variant="compact"
              />
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-[var(--c-border)] shadow-md bg-[#1b140d]">
              <img
                src={polecaneSlowoImg}
                alt="Polecane — Kaznodzieje, bibliści, teolodzy i specjaliści"
                className="w-full h-auto block object-cover aspect-[16/9]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search bar */}
      <section className="rounded-2xl border border-[var(--c-border)] bg-[var(--c-surface)] p-3.5 sm:p-4 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-1.5 sm:gap-2"
            role="tablist"
            aria-label="Filtruj dyscyplinę"
          >
            {FILTERS.map((f) => {
              const active = activeCategory === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(f.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer border ${
                    active
                      ? 'bg-[#2f251c] dark:bg-amber-500 text-white dark:text-[#1a1206] border-transparent shadow-sm'
                      : 'bg-[var(--c-bg)] text-[var(--c-text-soft)] border-[var(--c-border)] hover:border-[var(--c-accent)] hover:text-[var(--c-text)]'
                  }`}
                >
                  <span className="sm:hidden">{f.shortLabel}</span>
                  <span className="hidden sm:inline">{f.label}</span>
                  <span
                    className={`text-[11px] px-1.5 py-px rounded-md font-bold tabular-nums ${
                      active
                        ? 'bg-white/15 dark:bg-black/15'
                        : 'bg-[var(--c-accent-soft)] text-[var(--c-accent)]'
                    }`}
                  >
                    {categoryCounts[f.id]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-[var(--c-text-soft)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Szukaj autora, KKK, dzieła lub tematu…"
              aria-label="Szukaj autora, KKK, dzieła lub tematu"
              className="w-full pl-9 pr-8 py-2 rounded-xl text-sm bg-[var(--c-bg)] border border-[var(--c-border)] text-[var(--c-text)] placeholder:text-[var(--c-text-soft)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--c-accent)]/40 focus:border-[var(--c-accent)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Wyczyść wyszukiwanie"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-md text-[var(--c-text-soft)] hover:text-[var(--c-text)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Speakers Card Grid */}
      {filteredSpeakers.length === 0 ? (
        <div className="rounded-2xl border border-[var(--c-border)] bg-[var(--c-surface)] p-8 text-center space-y-3">
          <p className="text-sm sm:text-base font-semibold text-[var(--c-text)]">
            Nie znaleziono autorów ani ośrodków pasujących do wyszukiwania.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setQuery('');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--c-accent-soft)] text-[var(--c-accent)] text-xs sm:text-sm font-bold hover:opacity-90 cursor-pointer"
          >
            Pokaż wszystkich ({RECOMMENDED_SPEAKERS.length})
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {filteredSpeakers.map((sp) => (
            <article
              key={sp.id}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--c-border)] bg-[var(--c-surface)] p-5 shadow-xs hover:border-[var(--c-accent)]/60 hover:shadow-md transition-all"
            >
              <div className="space-y-3.5">
                {/* Header: Monogram + Name + Role */}
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${sp.accentBg} text-white font-heading-cinzel font-bold text-base flex items-center justify-center shrink-0 shadow-sm`}
                    aria-hidden="true"
                  >
                    {sp.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base sm:text-lg font-bold text-[var(--c-text)] leading-snug">
                      {sp.name}
                    </h2>
                    <p className={`text-xs font-semibold mt-0.5 ${sp.accentText}`}>
                      {sp.role}
                    </p>
                    <p className="text-xs text-[var(--c-text-soft)] mt-0.5 truncate">
                      {sp.project}
                    </p>
                  </div>
                </div>

                {/* Focus work badge */}
                {sp.focusWork && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--c-accent-soft)]/70 border border-[var(--c-accent)]/20 text-[11px] font-bold text-[var(--c-accent)]">
                    <BookMarked className="w-3 h-3 shrink-0" />
                    <span>{sp.focusWork}</span>
                  </div>
                )}

                {/* Description */}
                <p className="text-sm text-[var(--c-text-soft)] leading-relaxed">
                  {sp.description}
                </p>

                {/* Topic tags */}
                <div className="flex flex-wrap gap-1.5">
                  {sp.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[var(--c-bg)] border border-[var(--c-border)] text-[var(--c-text-soft)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action links */}
              <div className="pt-4 mt-4 border-t border-[var(--c-border)] flex flex-wrap items-center gap-2">
                <a
                  href={sp.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2f251c] dark:bg-amber-500 text-white dark:text-[#1a1206] text-xs font-bold hover:opacity-90 transition-opacity flex-1 sm:flex-initial min-w-[140px]"
                >
                  <Youtube className="w-3.5 h-3.5 shrink-0" />
                  <span>{sp.youtubeLabel || 'Oglądaj na YouTube'}</span>
                  <ExternalLink className="w-3 h-3 opacity-80 shrink-0" />
                </a>

                {sp.internalSectionId && (
                  <button
                    type="button"
                    onClick={() => onSelectSection(sp.internalSectionId!)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--c-accent-soft)] text-[var(--c-accent)] border border-[var(--c-accent)]/30 text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>{sp.internalLabel || 'Otwórz w portalu'}</span>
                  </button>
                )}

                {sp.secondaryUrl && (
                  <a
                    href={sp.secondaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--c-bg)] text-[var(--c-text)] border border-[var(--c-border)] hover:border-[var(--c-accent)] text-xs font-semibold transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5 shrink-0 text-[var(--c-accent)]" />
                    <span>{sp.secondaryLabel || 'Strona'}</span>
                  </a>
                )}
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Primary theological texts online */}
      <section className="rounded-2xl border border-[var(--c-border)] bg-[var(--c-surface)] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ScrollText className="w-4 h-4 text-[var(--c-accent)]" />
          <h2 className="font-heading-cinzel text-base sm:text-lg font-bold text-[var(--c-text)]">
            Źródła i teksty podstawowe online
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {PRIMARY_SOURCES.map((src) => (
            <a
              key={src.url}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-4 rounded-xl bg-[var(--c-bg)] border border-[var(--c-border)] hover:border-[var(--c-accent)] transition-colors flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--c-text)] leading-snug">
                    {src.title}
                  </h3>
                  <ExternalLink className="w-3.5 h-3.5 text-[var(--c-text-soft)] group-hover:text-[var(--c-accent)] shrink-0 mt-0.5" />
                </div>
                <p className="text-[11px] font-semibold text-[var(--c-accent)]">
                  {src.subtitle}
                </p>
                <p className="text-xs text-[var(--c-text-soft)] leading-relaxed">
                  {src.desc}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--c-text)] group-hover:text-[var(--c-accent)]">
                <Globe className="w-3.5 h-3.5" />
                {src.linkLabel}
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Subtle note about external links */}
      <p className="text-xs text-[var(--c-text-soft)] text-center leading-relaxed px-2">
        Odnośniki prowadzą do oficjalnych kanałów YouTube i stron źródłowych autorów oraz instytucji.
        Zestawienie ma charakter wyłącznie edukacyjno-formacyjny.
      </p>

      {/* Complementary sections strip inside "Słowo & Czytania" */}
      <section className="rounded-2xl border border-[var(--c-border)] bg-[var(--c-surface)] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--c-accent)]" />
          <h2 className="font-heading-cinzel text-base sm:text-lg font-bold text-[var(--c-text)]">
            Pozostałe sekcje w kategorii „Słowo &amp; Czytania”
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              id: 'langusta_plan' as SectionId,
              title: 'Langusta Plan',
              desc: 'Plan 4-letni i roczny z nagraniami o. Adama Szustaka OP',
              icon: BookOpen,
            },
            {
              id: 'biblia365plan' as SectionId,
              title: 'Biblia365 Plan',
              desc: 'Czytanie z komentarzem hebrajsko-greckim i lektorem AI',
              icon: Compass,
            },
            {
              id: 'szlaki_biblijne' as SectionId,
              title: 'Szlaki Biblijne',
              desc: 'Atlasy, mapy, makiety 3D i encyklopedia biblijna',
              icon: Map,
            },
            {
              id: 'biblia365' as SectionId,
              title: 'Biblia365',
              desc: 'Roczny cykl lektury Pisma Świętego i Apokryfów',
              icon: BookOpen,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className="group text-left p-4 rounded-xl bg-[var(--c-bg)] border border-[var(--c-border)] hover:border-[var(--c-accent)] transition-colors cursor-pointer flex flex-col justify-between gap-2"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-bold text-sm text-[var(--c-text)]">
                      <Icon className="w-4 h-4 text-[var(--c-accent)]" />
                      {item.title}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--c-text-soft)] group-hover:text-[var(--c-accent)] group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <p className="text-xs text-[var(--c-text-soft)] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
