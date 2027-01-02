import { SectionMeta, SectionId } from '../types';

export const SECTIONS: SectionMeta[] = [
  {
    id: 'info365',
    name: 'info365',
    shortTitle: 'Wprowadzenie & Przewodnik',
    subtitle: 'Wstęp, opis sekcji i szybki dostęp do wszystkich tomów',
    type: 'info',
    description: 'Wprowadzenie do rocznego cyklu Droga365, opisy każdego z 7 tomów z ilustracjami i bezpośrednimi odnośnikami.',
    badge: 'Przewodnik 365',
    icon: 'Compass',
    accentColor: '#7c3aed', // violet-600
    bgGradient: 'from-violet-900/20 via-purple-800/10 to-transparent'
  },
  {
    id: 'portal_embik365',
    name: 'Portal eMBiK365',
    shortTitle: 'Portal eMBiK365 – Przestrzeń Spotkania',
    subtitle: 'Wytyczne, wizualizacja, RODO (Privacy by Design) i manifest portalu Misji Barw i Kolorów',
    type: 'info',
    description: 'Kompleksowe, opisane i zwizualizowane wytyczne dla Portalu eMBiK365 (Widoki na Raj – Przestrzeń Spotkania): koncepcja wizualna, Siedem Barw wspólnoty, mechanizm „Pielgrzym” bez kont użytkowników, minimalizacja danych RODO, 3 modele funkcjonowania, moderacja, architektura techniczna i manifest.',
    badge: 'Portal • Wytyczne',
    icon: 'Globe',
    accentColor: '#b99a53', // gold
    bgGradient: 'from-amber-950/20 via-slate-900/15 to-transparent'
  },
  {
    id: 'wnr365',
    name: 'WnR365',
    shortTitle: 'Widoki na Raj',
    subtitle: 'Blog duchowy i rozważania na każdy dzień',
    type: 'reader',
    description: 'Codzienne spojrzenie na rzeczywistość oczami wiary, nadziei i perspektywy wieczności. 365 wpisów o spotkaniu Boga w codzienności.',
    badge: 'Blog 365',
    icon: 'Feather',
    accentColor: '#b45309', // amber-700
    bgGradient: 'from-amber-900/20 via-amber-800/10 to-transparent'
  },
  {
    id: 'rhz365',
    name: 'RHZ365',
    shortTitle: 'Różaniec Historii Zbawienia',
    subtitle: 'Modlitwa i kontemplacja wielkich dzieł Bożych',
    type: 'reader',
    description: 'Modlitwa różańcowa prowadząca przez całą historię zbawienia: od Stworzenia, przez Przymierza z patriarchami, tajemnice Chrystusa, aż po Nowe Jeruzalem.',
    badge: 'Modlitwa 365',
    icon: 'Cross',
    accentColor: '#0369a1', // sky-700
    bgGradient: 'from-sky-900/20 via-sky-800/10 to-transparent'
  },
  {
    id: 'nowyRHZ',
    name: 'nowyRHZ365',
    shortTitle: 'nowyRHZ365',
    subtitle: '2 cykle po 175 tajemnic • 365 dni modlitwy',
    type: 'info',
    description: 'nowyRHZ365 – Nowy Różaniec Historii Zbawienia na 365 dni w 2 cyklach po 175 tajemnic z przerwą letnią (18–24 VI) i adwentową (17–24 XII). Interaktywna aplikacja różańcowa z lektorem mowy, dopowiedzeniami po słowie „Jezus” i zliczaniem dziesiątek.',
    badge: 'nowyRHZ365',
    icon: 'Sparkles',
    accentColor: '#b8892b', // gold
    bgGradient: 'from-amber-950/20 via-sky-900/10 to-transparent'
  },
  {
    id: 'pompejanka',
    name: 'Pompejanka',
    shortTitle: '54-dniowa Nowenna Pompejańska',
    subtitle: '27 dni części błagalnej + 27 dni części dziękczynnej (rosa-pomp.pages.dev)',
    type: 'info',
    description: 'Nowenna Pompejańska „nie do odparcia” — 54 dni codziennej modlitwy różańcowej (27 dni części błagalnej i 27 dni części dziękczynnej) z kalendarzem postępów, modlitwami wstępnymi i końcowymi oraz lektorem na rosa-pomp.pages.dev.',
    badge: '54 dni • rosa-pomp.pages.dev',
    icon: 'Flame',
    accentColor: '#be123c', // rose-700
    bgGradient: 'from-rose-950/25 via-amber-900/15 to-transparent'
  },
  {
    id: 'biblia365',
    name: 'Biblia365',
    shortTitle: 'Pismo Święte i Apokryfy',
    subtitle: 'Czytania biblijne oraz wczesnochrześcijańskie teksty',
    type: 'reader',
    description: 'Kompletny roczny program lektury Słowa Bożego wraz z cennymi apokryfami wczesnochrześcijańskimi rzucającymi światło na tradycję biblijną.',
    badge: 'Słowo Boże',
    icon: 'BookOpen',
    accentColor: '#15803d', // emerald-700
    bgGradient: 'from-emerald-900/20 via-emerald-800/10 to-transparent'
  },
  {
    id: 'biblia365plan',
    name: 'Biblia365 Plan',
    shortTitle: 'Plan Czytania Biblii',
    subtitle: 'Plan Czytania, Komentarz Hebrajsko-Grecki & Lektor AI',
    type: 'info',
    description: 'Plan czytania Pisma Świętego dzień po dniu, księga po księdze i rozdział po rozdziale z automatycznym śledzeniem postępów, komentarzem hebrajskim, aramejskim, greckim i łacińskim, kontekstem geopolitycznym, florą i fauną oraz lektorem AI na biblia365plan.pages.dev.',
    badge: 'Plan Czytania • Lektor AI',
    icon: 'BookOpen',
    accentColor: '#059669', // emerald-600
    bgGradient: 'from-emerald-950/20 via-teal-900/10 to-transparent'
  },
  {
    id: 'langusta_plan',
    name: 'Langusta Plan',
    shortTitle: 'Słowo i Langusta — Plan Czytania Biblii',
    subtitle: 'Plan 4-letni i roczny na 4 tory z nagraniami o. Adama Szustaka OP (langusta.pages.dev)',
    type: 'info',
    description: 'Czteroletni i roczny plan czytania Pisma Świętego na cztery tory równoległe z nagraniami o. Adama Szustaka OP (Langusta na Palmie), powiązanymi rekolekcjami, tekstem Biblii z podświetlaniem słowo po słowie i trwałą synchronizacją postępu na langusta.pages.dev.',
    badge: '4 tory • langusta.pages.dev',
    icon: 'BookOpen',
    accentColor: '#ea580c', // orange-600
    bgGradient: 'from-orange-950/25 via-emerald-950/15 to-transparent'
  },
  {
    id: 'szlaki_biblijne',
    name: 'Szlaki Biblijne',
    shortTitle: 'Biblia 365 · Szlaki biblijne',
    subtitle: '11 modułów • 100 opracowań offline: atlasy, mapy, genealogie, makiety 3D, encyklopedia i synopsa',
    type: 'info',
    description: 'Kompletny, działający także offline zbiór Biblia 365 · Szlaki biblijne: Śladami Jezusa, Mojżesz i Jozue, Ziemia Obiecana, 20 map historii zbawienia, drzewa genealogiczne, 12 makiet 3D, encyklopedia biblijna, tematy i sieć powiązań, synopsa Ewangelii, Dwa Testamenty, wspólna wyszukiwarka i notatnik.',
    badge: 'Atlasy • 100 opracowań',
    icon: 'Map',
    accentColor: '#164e40', // deep emerald
    bgGradient: 'from-emerald-950/25 via-amber-950/15 to-transparent'
  },
  {
    id: 'polecane_slowo',
    name: 'Polecane',
    shortTitle: 'Polecane · Kaznodzieje, Bibliści i Teolodzy',
    subtitle: 'Biblia, Katechizm (KKK), dogmatyka, patrystyka, tomizm oraz nauka i wiara',
    type: 'info',
    description: '24 polecanych polskich kaznodziejów, biblistów, teologów i ośrodków komentujących Pismo Święte, Katechizm Kościoła Katolickiego (KKK), Sumę Teologiczną, Ojców Kościoła oraz dialog nauki i wiary (m.in. o. Adam Szustak OP, o. Remi Recław SJ, dr hab. Marcin Majewski, ks. Grzegorz Strzelczyk, ks. Marek Starowieyski, ks. Michał Heller, prof. Krzysztof Meissner, Instytut Tomistyczny, Opactwo w Tyńcu).',
    badge: 'Kaznodzieje & Bibliści',
    icon: 'GraduationCap',
    accentColor: '#b45309', // amber-700
    bgGradient: 'from-amber-950/20 via-emerald-950/10 to-transparent'
  },
  {
    id: 'ksiazki_amazon',
    name: 'Książki na Amazon',
    shortTitle: 'Książki: Widoki na Raj',
    subtitle: 'Seria książkowa „Widoki na Raj” na Amazon.pl (Druk & E-book)',
    type: 'info',
    description: 'Oficjalna seria 7 publikacji książkowych „Widoki na Raj” na Amazon.pl (wersja skrócona, Tom 1 Zima, Tom 5 RHZ i Tom 6 Nowy RHZ już dostępne; Tom 2 Wiosna, Tom 3 Lato i Tom 4 Jesień w trakcie przygotowywania).',
    badge: 'Kup na Amazon.pl',
    icon: 'ShoppingBag',
    accentColor: '#ea580c', // orange-600 (Amazon orange)
    bgGradient: 'from-amber-950/20 via-orange-900/10 to-transparent'
  },

  {
    id: 'peligrim365',
    name: 'Peligrim365',
    shortTitle: 'Peligrim365 – Pielgrzymka',
    subtitle: 'Całoroczna Pielgrzymka Piesza i Cyfrowa (peligrim365.pages.dev)',
    type: 'info',
    description: 'Darmowa, całoroczna aplikacja pielgrzymkowa łącząca Mapę AON, Via Air, WW Trinity i Peligrim Nav 3D. Trasa piesza bez promów od 14 czerwca do 13 czerwca, mapy OpenStreetMap, lektor offline TTS oraz codzienne czytania WnR365, RHZ365 i Biblia365 (peligrim365.pages.dev).',
    badge: 'Pielgrzymka 365 • peligrim365.pages.dev',
    icon: 'Compass',
    accentColor: '#059669', // emerald-600
    bgGradient: 'from-emerald-950/20 via-teal-900/10 to-transparent'
  },
  {
    id: 'widoki_peligrim',
    name: 'Widoki · Peligrim365',
    shortTitle: 'Widoki na Raj · Peligrim365',
    subtitle: '365 dni pielgrzymowania przez Słowo, świat i życie (widoki.pages.dev)',
    type: 'info',
    description: '365 dni pielgrzymowania przez Słowo, świat i życie — program pielgrzymowania od jutrzni do komplety, rytm pełny lub skrócony, filmy dnia w ramce, mapa szlaku, kalendarz 365 dni, lektor głosowy i biblioteka (widoki.pages.dev).',
    badge: '365 dni • widoki.pages.dev',
    icon: 'Sun',
    accentColor: '#153f36', // deep emerald
    bgGradient: 'from-emerald-950/25 via-amber-900/15 to-transparent'
  },
  {
    id: 'msza',
    name: 'Msza',
    shortTitle: 'Mszał Rzymski i Lekcjonarz',
    subtitle: 'Obrzędy Mszy Świętej i czytania na każdy dzień (msza.pages.dev)',
    type: 'info',
    description: 'Cyfrowy Mszał Rzymski z lekcjonarzami, kalendarzem liturgicznym oraz pełnymi tekstami obrzędów Mszy Świętej i czytań na każdy dzień roku (msza.pages.dev).',
    badge: 'Mszał & Lekcjonarz • msza.pages.dev',
    icon: 'Church',
    accentColor: '#9f1239', // rose-800
    bgGradient: 'from-rose-950/20 via-amber-900/10 to-transparent'
  },
  {
    id: 'liturgia',
    name: 'Liturgia Online',
    shortTitle: 'Liturgia Online — Transmisje Mszy Świętych',
    subtitle: 'Ogólnopolski katalog transmisji Mszy Świętych online (liturgia-biq.pages.dev)',
    type: 'info',
    description: 'Ogólnopolski katalog transmisji Mszy Świętych online z harmonogramem godzina po godzinie oraz kościół po kościele, z filtrowaniem według miasta i diecezji (liturgia-biq.pages.dev).',
    badge: 'Live • liturgia-biq.pages.dev',
    icon: 'Tv',
    accentColor: '#9f1239', // burgundy/rose
    bgGradient: 'from-rose-950/25 via-amber-900/15 to-transparent'
  },
  {
    id: 'spowiedz',
    name: 'Spowiedź',
    shortTitle: 'Rachunek Sumienia i Spowiedź',
    subtitle: 'Prywatny, szyfrowany rachunek sumienia i przygotowanie do spowiedzi (spowiedz.pages.dev)',
    type: 'info',
    description: 'Prywatny, lokalnie szyfrowany (AES-256) cyfrowy rachunek sumienia z darmowym lektorem TTS, opracowany w oparciu o nauczanie KKK, papieży, rady ewangeliczne i czystość małżeńską (spowiedz.pages.dev).',
    badge: 'Rachunek Sumienia • spowiedz.pages.dev',
    icon: 'HeartHandshake',
    accentColor: '#6d28d9', // violet-700
    bgGradient: 'from-violet-950/20 via-purple-900/10 to-transparent'
  },
  {
    id: 'pieklo_niebo',
    name: 'Piekło – Niebo',
    shortTitle: 'Kreator Origami A4',
    subtitle: 'Składana wizytówka origami 3D • CMYK & RGBA (pieklo-niebo.pages.dev)',
    type: 'info',
    description: 'Interaktywny projektant składanej karty origami typu piekło–niebo z arkusza A4 do formatu wizytówki 85×55 mm, z animacją składania 3D, optyką CMYK/RGBA i gotowym wydrukiem PDF (pieklo-niebo.pages.dev).',
    badge: 'Origami 3D • pieklo-niebo.pages.dev',
    icon: 'Layers',
    accentColor: '#6366f1', // indigo-500
    bgGradient: 'from-indigo-950/20 via-amber-900/10 to-transparent'
  },
  {
    id: 'swiatynia',
    name: 'Świątynia',
    shortTitle: 'Świątynia — Makiety biblijne 2D i 3D',
    subtitle: 'Nowe Jeruzalem i Świątynia Salomona w 3D • wymiary, rzuty i przekroje (temple365.pages.dev)',
    type: 'info',
    description: 'Obejrzyj Nowe Jeruzalem i Świątynię Salomona w interaktywnym 3D oraz na rzutach i przekrojach 2D. Poznaj biblijne wymiary, proporcje oraz strukturę Świątyni na temple365.pages.dev.',
    badge: 'Makiety 2D/3D • temple365.pages.dev',
    icon: 'Landmark',
    accentColor: '#14675f', // teal-emerald
    bgGradient: 'from-teal-950/25 via-amber-900/15 to-transparent'
  },
  {
    id: 'histada',
    name: 'Histada',
    shortTitle: 'Gra: Histada',
    subtitle: 'Dzieje i historia – historia się dzieje',
    type: 'info',
    description: 'Trylogia gier dla poszukujących prawdy. Autorski projekt łączący historię, naukę, kulturę, filozofię i wiarę – wybór wersji 1.0 (histada.pages.dev) oraz 2.0 (histada.pages.dev/v2).',
    badge: 'Gra 1.0 & 2.0',
    icon: 'Gamepad2',
    accentColor: '#7c3aed', // purple-600
    bgGradient: 'from-purple-950/20 via-violet-900/10 to-transparent'
  },
  {
    id: 'alexplayer',
    name: 'Widoki & Alex Player',
    shortTitle: 'Odtwarzacz YouTube',
    subtitle: 'Odtwarzacz utworów z kanałów @widokinaraj i @0minik0',
    type: 'info',
    description: 'Odtwarzacz wszystkich utworów z kanałów YouTube @widokinaraj i @0minik0 z automatycznym i ręcznym odtwarzaniem, zapisem stanu odsłuchu oraz zsynchronizowanym tekstem wyraz po wyrazie (widoki-alex-player.pages.dev).',
    badge: 'Odtwarzacz YouTube • Karaoke',
    icon: 'Headphones',
    accentColor: '#0d9488', // teal-600
    bgGradient: 'from-teal-950/20 via-cyan-900/10 to-transparent'
  },
  {
    id: 'ebook_wnr',
    name: 'ebook WnR365',
    shortTitle: 'Księga Widoki na Raj',
    subtitle: 'Wydanie e-book w formie przewracanych kartek',
    type: 'flipbook',
    description: 'Interaktywny e-book z przewracanymi kartkami. Wolumin myśli, aforyzmów i medytacji bloga Widoki na Raj w formie oprawnego dzieła.',
    badge: 'Flipbook E-book',
    icon: 'Book',
    accentColor: '#92400e', // amber-800
    bgGradient: 'from-amber-950/20 via-amber-900/10 to-transparent'
  },
  {
    id: 'ebook_rhz',
    name: 'ebook RHZ365',
    shortTitle: 'Modlitewnik RHZ',
    subtitle: 'Różaniec w formie przewracanych kartek',
    type: 'flipbook',
    description: 'Wirtualny modlitewnik różańcowy. Przewracaj kartki z ilustracjami tajemnic, pieśniami, medytacjami i aktami zawierzenia.',
    badge: 'Flipbook E-book',
    icon: 'Compass',
    accentColor: '#1e40af', // blue-800
    bgGradient: 'from-blue-950/20 via-blue-900/10 to-transparent'
  },
  {
    id: 'ebook_nowyrhz',
    name: 'ebook NowyRHZ365',
    shortTitle: 'Nowy Modlitewnik RHZ',
    subtitle: 'Nowy Różaniec w formie przewracanych kartek (365 dni)',
    type: 'flipbook',
    description: 'Monumentalne wydanie Nowego Różańca Historii Zbawienia (365 dni, 2 cykle i przerwy) w interfejsie książkowym A5. Zawiera czytania biblijne, rozważania, 10 dopowiedzeń po słowie Jezus oraz modlitwy końcowe.',
    badge: 'Flipbook E-book',
    icon: 'Sparkles',
    accentColor: '#c2410c', // orange-700
    bgGradient: 'from-amber-950/20 via-orange-950/10 to-transparent'
  },
  {
    id: 'ebook_biblia',
    name: 'ebook Biblia365',
    shortTitle: 'Księga Słowa i Apokryfów',
    subtitle: 'Biblia w formie przewracanych kartek',
    type: 'flipbook',
    description: 'Biblioteka ksiąg natchnionych i apokryfów w formacie bibliofilskiej księgi z realistycznym przewracaniem pergaminowych kart.',
    badge: 'Flipbook E-book',
    icon: 'Library',
    accentColor: '#166534', // green-800
    bgGradient: 'from-green-950/20 via-green-900/10 to-transparent'
  },
  {
    id: 'bio365',
    name: 'Bio365',
    shortTitle: 'Biografia',
    subtitle: 'Wspomnienia i droga życia w formie przewracanych kartek',
    type: 'flipbook',
    description: 'Osobista, pełna miłości i wdzięczności autobiografia małżeńska Dominika i jego ukochanej żony rozpisana na 365 dni wspomnień, świadectwa i pamiątek.',
    badge: 'Autobiografia Flipbook',
    icon: 'HeartHandshake',
    accentColor: '#9f1239', // rose-800
    bgGradient: 'from-rose-950/20 via-rose-900/10 to-transparent'
  },
  {
    id: 'radio',
    name: 'Radio 24/7',
    shortTitle: 'Radio Internetowe',
    subtitle: '4 stacje w ciągłej pętli 24/7 z lektorem AI',
    type: 'info',
    description: 'Internetowe Radio Widoki na Raj nadające w pętli 24/7 cztery stacje: nowyRHZ365 (365 dni), Widoki na Raj (365 dni), Biblia i Apokryfy (365 dni) oraz pierwotny RHZ (365 dni) z automatycznym lektorem mowy i ciągłym podsłuchem eteru.',
    badge: 'Radio 24/7',
    icon: 'Radio',
    accentColor: '#e11d48',
    bgGradient: 'from-rose-950/20 via-rose-900/10 to-transparent'
  },
  {
    id: 'grafika',
    name: 'Materiały & Ilustracje',
    shortTitle: 'Galeria Zasobów',
    subtitle: 'Repozytorium graficzne, pliki i materiały administratora',
    type: 'info',
    description: 'Kompletna galeria materiałów graficznych, ilustracji, okładek książek oraz plików zaimportowanych przez administratora wraz z edytorem WYSIWYG.',
    badge: 'Galeria & Media',
    icon: 'Image',
    accentColor: '#c026d3', // fuchsia-600
    bgGradient: 'from-fuchsia-900/20 via-purple-800/10 to-transparent'
  },
  {
    id: 'wideo',
    name: 'Wideo YouTube',
    shortTitle: 'Generator Wideo MP4',
    subtitle: 'Generator wideo MP4 na YouTube z czarnym tłem, lektorem i napisami karaoke',
    type: 'info',
    description: 'Dedykowany generator plików wideo MP4 w jakości Full HD (1080p i 720p) dla serwisu YouTube: czarne tło, animacja koralików różańcowych RGBA/CMYK, automatyczny lektor syntezy mowy oraz zsynchronizowane napisy karaoke dla wszystkich 4 dzieł.',
    badge: 'Wideo YouTube MP4',
    icon: 'Video',
    accentColor: '#dc2626', // red-600
    bgGradient: 'from-red-950/20 via-rose-900/10 to-transparent'
  },
  {
    id: 'ustawienia',
    name: 'Ustawienia & Aplikacja',
    shortTitle: 'Ustawienia & PWA/APK',
    subtitle: 'Wersje mobilne Android (APK/AAB), iOS (IPA/PWA), Desktop i konfiguracja',
    type: 'info',
    description: 'Instalacja aplikacji na smartfonie (Android APK i AAB, iOS IPA i Web Clip), tablecie i komputerze PC/Mac (PWA 100% offline). Personalizacja motywu dark/light, rozmiaru czcionki, lektora mowy oraz synchronizacja.',
    badge: 'Aplikacja & PWA',
    icon: 'Smartphone',
    accentColor: '#0284c7', // sky-600
    bgGradient: 'from-sky-950/20 via-blue-900/10 to-transparent'
  }
];

export function getSectionById(id: SectionId | string): SectionMeta {
  const normalizedId = id === 'wnr366' ? 'wnr365' : id;
  return SECTIONS.find(s => s.id === normalizedId) || SECTIONS[0];
}
