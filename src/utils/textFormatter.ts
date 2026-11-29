/**
 * Narzędzie do czyszczenia tekstu i usuwania niepożądanych znaków "Enter" (twardych łamań wierszy).
 * Łączy rozbite wiersze w płynne, wyjustowane obustronnie akapity o interlinii 1.15 i stylu Times New Roman.
 */

// Usuwa pojedyncze znaki nowej linii (Enter) wewnątrz akapitów, zachowując podział na właściwe akapity
export function cleanParagraphsFromEnters(rawText: string): string[] {
  if (!rawText) return [];

  // Standaryzacja znaków końca linii
  const normalized = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');

  // Podział na akapity według 2 lub więcej znaków nowej linii (\n\n+)
  const chunks = normalized.split(/\n\s*\n+/);
  const paragraphs: string[] = [];

  for (const chunk of chunks) {
    const trimmed = chunk.trim();
    if (!trimmed) continue;

    // Zachowaj elementy list wypunktowanych jako osobne linie
    const lines = trimmed.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length > 0 && lines.every(l => /^[•\-]\s+/.test(l))) {
      for (const line of lines) {
        paragraphs.push(line.replace(/\s{2,}/g, ' ').replace(/\s+([.,;:!?])/g, '$1').trim());
      }
      continue;
    }

    // Usuwamy pojedyncze znaki "Enter" wewnątrz akapitu, zastępując je spacją
    const cleaned = trimmed
      .replace(/\n+/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s+([.,;:!?])/g, '$1')
      .trim();

    if (cleaned.length > 0) {
      paragraphs.push(cleaned);
    }
  }

  return paragraphs;
}

// Przygotowuje sformatowany kod HTML do wyświetlania na stronie z pełnym wyjustowaniem obustronnym
export function formatContentForReaderHtml(rawContent: string): string {
  if (!rawContent) return '';

  const normalized = rawContent
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');

  // Normalizacja: zapewnienie, że nagłówki Markdown i linie poziome są czysto rozdzielone pustą linią
  let preprocessed = normalized
    .replace(/([^\n])\n(#{1,4}\s+[^\n]+)/g, '$1\n\n$2')
    .replace(/(#{1,4}\s+[^\n]+)\n([^\n#])/g, '$1\n\n$2')
    .replace(/([^\n])\n(---\s*)\n/g, '$1\n\n$2\n');

  // Usuwamy ewentualne pozostałości osadzonych kontenerów HTML kodów QR
  // (Kody QR są renderowane natywnie jako komponenty React w sekcji qrBadges, więc czysty tekst nie powinien zawierać znaczników HTML)
  let textWithoutQr = preprocessed
    .replace(/<div class=['"]wnr-qr-container[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/gi, '')
    .replace(/<div class=['"][^'"]*wnr-qr-container[^'"]*['"][\s\S]*?<\/div>\s*<\/div>/gi, '')
    .replace(/<div class=['"][^'"]*wnr-qr-container[^'"]*['"][\s\S]*?<\/div>/gi, '')
    .replace(/<div class=['"][^'"]*qr-code-embed-card[^'"]*['"][\s\S]*?<\/div>/gi, '');

  // Dzielimy na akapity
  const rawParagraphs = textWithoutQr.split(/\n\s*\n+/);
  const htmlParts: string[] = [];

  for (let para of rawParagraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;

    // Obsługa nagłówków Markdown (#, ##, ###, ####)
    if (trimmed.startsWith('# ')) {
      const title = trimmed.replace(/^#\s+/, '').trim();
      htmlParts.push(`<h1 class="font-heading-cinzel font-bold text-xl sm:text-2xl mt-6 mb-2 text-[#2a2016] dark:text-[#f3e8d2] text-center">${escapeHtml(title)}</h1>`);
      continue;
    }
    if (trimmed.startsWith('## ')) {
      const title = trimmed.replace(/^##\s+/, '').trim();
      htmlParts.push(`<h2 class="font-heading-cinzel font-bold text-lg sm:text-xl mt-5 mb-2 text-amber-900 dark:text-amber-300 text-center">${escapeHtml(title)}</h2>`);
      continue;
    }
    if (trimmed.startsWith('### ')) {
      const title = trimmed.replace(/^###\s+/, '').trim();
      htmlParts.push(`<h3 class="font-heading-cinzel font-bold text-base sm:text-lg mt-5 mb-2 text-amber-900 dark:text-amber-300 text-left border-b border-amber-600/20 pb-1">${formatInlineMarkdown(title)}</h3>`);
      continue;
    }
    if (trimmed.startsWith('#### ')) {
      const title = trimmed.replace(/^####\s+/, '').trim();
      htmlParts.push(`<h4 class="font-heading-cinzel font-bold text-sm sm:text-base mt-3.5 mb-1.5 text-amber-800 dark:text-amber-400 text-left uppercase tracking-wide">${formatInlineMarkdown(title)}</h4>`);
      continue;
    }
    if (trimmed === '---') {
      htmlParts.push(`<hr class="my-4 border-amber-600/25 dark:border-amber-500/20" />`);
      continue;
    }

    // Obsługa cytatów Markdown (> )
    if (trimmed.startsWith('> ')) {
      const quoteText = trimmed.replace(/^>\s*/gm, ' ').replace(/\n+/g, ' ').trim();
      const formattedQuote = formatInlineMarkdown(quoteText);
      htmlParts.push(`<blockquote class="border-l-4 border-amber-600/50 bg-amber-50/50 dark:bg-amber-950/25 rounded-r-xl pl-4 pr-3 py-2.5 my-3 italic text-stone-800 dark:text-stone-200 font-serif-book" style="font-family: 'Times New Roman', Times, Georgia, serif; line-height: 1.25; text-align: justify; text-justify: inter-word;">${formattedQuote}</blockquote>`);
      continue;
    }

    // Obsługa list wypunktowanych (• lub - na początku linii)
    const blockLines = trimmed.split('\n').map(l => l.trim()).filter(Boolean);
    if (blockLines.length > 0 && blockLines.every(l => /^[•\-]\s+/.test(l))) {
      const listItems = blockLines
        .map(line => {
          const itemText = line
            .replace(/^[•\-]\s+/, '')
            .replace(/\s{2,}/g, ' ')
            .replace(/\s+([.,;:!?])/g, '$1')
            .trim();
          return `<li style="font-family: 'Times New Roman', Times, Georgia, serif; line-height: 1.15; text-align: justify; text-justify: inter-word; margin-bottom: 0.25em;">${formatInlineMarkdown(itemText)}</li>`;
        })
        .join('\n');
      htmlParts.push(`<ul class="list-disc pl-6 my-2 space-y-1">${listItems}</ul>`);
      continue;
    }

    // Usuwamy pojedyncze znaki "Enter" wewnątrz akapitu (zamiana na spację) dla zachowania idealnej estetyki
    const cleanedText = trimmed
      .replace(/\n+/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s+([.,;:!?])/g, '$1')
      .trim();

    if (!cleanedText) continue;

    // Przetwarzanie formatowania Markdown: **pogrubienie** oraz *kursywa* (z obsługą zagnieżdżenia)
    const formattedHtml = formatInlineMarkdown(cleanedText);

    // Estetyczne wyróżnienie poszczególnych paciorków Zdrowaś Maryjo w czytnikach i e-bookach
    if (/^\*\*\d{1,2}\.\*\*\s+Zdrowaś Maryjo/i.test(cleanedText)) {
      htmlParts.push(`<div class="my-2.5 p-3 sm:p-3.5 rounded-xl bg-amber-50/45 dark:bg-amber-950/20 border border-amber-600/25 dark:border-amber-500/20 shadow-xs"><p class="app-reading-para m-0" style="font-family: 'Times New Roman', Times, Georgia, serif; line-height: 1.25; text-align: justify; text-justify: inter-word;">${formattedHtml}</p></div>`);
      continue;
    }

    htmlParts.push(`<p class="app-reading-para" style="font-family: 'Times New Roman', Times, Georgia, serif; line-height: 1.15; text-align: justify; text-justify: inter-word;">${formattedHtml}</p>`);
  }

  return htmlParts.join('\n');
}

function formatInlineMarkdown(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*((?:[^*]|\*(?!\*))+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function escapeHtml(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
