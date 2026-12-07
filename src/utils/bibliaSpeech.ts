import type { BibliaYearEntry } from '../data/bibliaTypes';
import { numberToPolishOrdinal } from './polishSpeechNormalizer';

/**
 * Przygotowanie tekstu Biblia365 dla lektora i generatora MP4.
 *
 * Lektor odczytuje wyłącznie samą czystą treść (tekst biblijny i komentarz/modlitwę) –
 * bez tytułów ksiąg, numerów rozdziałów, nagłówków sekcji, numerów wersetów
 * ani sigli typu «« Mt 1 »» czy odnośników w nawiasach (w. 1–17).
 */

const FEMININE_ORDINAL_NOUNS = /^(Księga|Ewangelia|Apokalipsa)\b/i;

/** "1 List św. Piotra" -> "Pierwszy List świętego Piotra", "2 Księga Kronik" -> "Druga Księga Kronik" */
export function getSpokenBookTitle(bookTitle: string): string {
  let t = (bookTitle || '').trim();
  const lead = t.match(/^(\d+)\s+(.*)$/);
  if (lead) {
    const n = parseInt(lead[1], 10);
    const rest = lead[2];
    const gender = FEMININE_ORDINAL_NOUNS.test(rest) ? 'f' : 'm';
    const ord = numberToPolishOrdinal(n, gender);
    t = `${ord.charAt(0).toUpperCase()}${ord.slice(1)} ${rest}`;
  }
  return t
    .replace(/\bTestamenty 12 Patriarchów\b/, 'Testamenty Dwunastu Patriarchów')
    .replace(/(?<!\p{L})wg\s+/gu, 'według ')
    .replace(/(?<!\p{L})św\.\s*/gu, 'świętego ')
    .replace(/\s+-\s+/g, ', ');
}

/** "rozdział pierwszy" / dla Psalmów "psalm pierwszy" */
export function getSpokenChapterLabel(entry: Pick<BibliaYearEntry, 'bookTitle' | 'chapter'>): string {
  const isPsalms = /Psalm/i.test(entry.bookTitle) && !/Salomona/i.test(entry.bookTitle);
  return `${isPsalms ? 'psalm' : 'rozdział'} ${numberToPolishOrdinal(entry.chapter, 'm')}`;
}

/** Jedyna zapowiedź lektora: nazwa księgi i rozdział */
export function getBibliaSpokenIntro(entry: BibliaYearEntry): string {
  return `${getSpokenBookTitle(entry.bookTitle)}, ${getSpokenChapterLabel(entry)}.`;
}

/** Rozdziela treść wpisu na tekst biblijny (sekcja 1) i komentarz (sekcje 2+) */
export function splitBibliaContent(content: string): { scripture: string; commentary: string } {
  const c = content || '';
  const idx = c.search(/\n##\s*2\.\s/);
  if (idx === -1) return { scripture: c, commentary: '' };
  return { scripture: c.slice(0, idx), commentary: c.slice(idx) };
}

/** Sam tekst rozdziału: bez tytułów, nagłówków, numerów rozdziałów, numerów wersetów i sigli */
export function cleanScriptureForSpeech(scripture: string): string {
  return (scripture || '')
    .split('\n')
    .filter(line => !/^\s*#/.test(line))
    .join('\n')
    // Usuń znaczniki <werset nr="..." /> oraz niedomknięte <werset nr="
    .replace(/<werset\s+nr\s*=\s*"?\s*(?:\*\*\s*\d+[a-z]?\s*\*\*|\d+[a-z]?)?\s*"?\s*\/?>?/gi, ' ')
    .replace(/<\/?[a-z][^>]*>/gi, ' ')
    // Usuń sigla końcowe typu «« Mt 1 »»
    .replace(/«««?[^»]*»»»?/g, ' ')
    // Usuń pogrubione numery wersetów (**1**, **12a**, **1–2**)
    .replace(/\*\*\s*\d+[a-z]?(?:\s*[–-]\s*\d+[a-z]?)?\s*\*\*/gi, ' ')
    // Usuń cyfry w indeksie górnym
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, '')
    // Usuń samodzielne numery wersetów na początku linii lub po nowej linii
    .replace(/^\s*\d+[a-z]?\s+(?=[\p{L}„«"—–\-\[\(])/gmu, '')
    // Usuń szablonowy nagłówek księgi i rozdziału z apokryfów Roku 4
    .replace(/Słowo nauki i świadectwa wiary z księgi:\s*[^.]+\.\s*/gi, '')
    // Usuń puste nawiasy i znaki techniczne (zostawiając słowa z nawiasów kwadratowych BT)
    .replace(/\(\s*\)|<\s*>|\[\s*\]/g, ' ')
    .replace(/[<>\[\]]/g, '')
    .replace(/^\s*-{3,}\s*$/gm, '')
    .replace(/[*_]/g, '')
    // Usuń samotne kropki po pustych wersetach (np. "**15** .")
    .replace(/(^|\s)\.\s*(?=\s|$)/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n\n')
    .trim();
}

/** Komentarz: sam czysty tekst retoryczny bez żadnych nagłówków, tytułów, numeracji i odnośników wersetowych */
export function cleanCommentaryForSpeech(commentary: string): string {
  return (commentary || '')
    .split('\n')
    .map(line => {
      // Pomiń wszelkie nagłówki markdown (np. ## 2. Miejsce rozdziału w księdze, ### ...)
      if (/^\s*#{1,6}\s*/.test(line)) {
        return '';
      }
      return line
        .replace(/^\s*(?:\d+\.|[-•*])\s+/, '')
        .replace(/^\s*>\s?/, '');
    })
    .join('\n')
    .replace(/^\s*-{3,}\s*$/gm, '')
    // Odnośniki w nawiasach (w. 1–17), (Oz 11, 1), (KKK 528), (rozdz. 12), (por. Ap 17–18), (13, 16)
    .replace(/\s*\((?:(?:por\.\s*)?(?:ww?\.|KKK|rozdz(?:iały|iał)?\.?|[1-4]?\s*\p{Lu}\p{Ll}{0,5})\s*\d[^()]*|\d+\s*,\s*\d[^()]*)\)/gu, '')
    .replace(/\s*[–-]\s*(?:[1-4]\s*)?\p{Lu}\p{Ll}{0,4}\s+\d+(?:\s*,\s*\d+(?:\s*[–-]\s*\d+)?)?(?=\))/gu, '')
    .replace(/[Ͱ-Ͽἀ-῿֐-׿]+/g, ' ')
    .replace(/\(\s*[,;\s]*\)/g, ' ')
    .replace(/[*_]/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n\n')
    .trim();
}

export interface BibliaSpeechParts {
  intro: string;
  scripture: string;
  commentary: string;
}

/** Czyści surową treść markdown Biblia365 do samej płynnej treści dla lektora (bez tytułów, rozdziałów i numerów wersetów) */
export function cleanBibliaContentForSpeech(content: string): string {
  const { scripture, commentary } = splitBibliaContent(content || '');
  return [cleanScriptureForSpeech(scripture), cleanCommentaryForSpeech(commentary)]
    .filter(Boolean)
    .join('\n\n');
}

export function getBibliaSpeechParts(entry: BibliaYearEntry): BibliaSpeechParts {
  const { scripture, commentary } = splitBibliaContent(entry.content);
  return {
    intro: '',
    scripture: cleanScriptureForSpeech(scripture),
    commentary: cleanCommentaryForSpeech(commentary)
  };
}

/** Pełny tekst dla lektora w czytniku – wyłącznie czysta treść bez tytułów, numerów rozdziałów i wersetów */
export function buildBibliaSpeechText(entry: BibliaYearEntry): string {
  const p = getBibliaSpeechParts(entry);
  return [p.scripture, p.commentary].filter(Boolean).join('\n\n');
}
