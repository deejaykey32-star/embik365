/**
 * Universal, React-safe DOM Auto-Translator for all 16 languages.
 *
 * - Never inserts/removes DOM nodes (only updates Text.nodeValue & placeholder/title),
 *   so React reconciliation remains 100% stable.
 * - Preserves original source text in WeakMaps so switching PL -> EN -> DE -> PL
 *   always translates cleanly from the original text without drift.
 * - Batches unique strings and caches translations in memory + localStorage for instant re-renders.
 */

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'CODE',
  'PRE',
  'SVG',
  'TEXTAREA',
  'INPUT',
  'IFRAME',
  'CANVAS',
  'AUDIO',
  'VIDEO'
]);

const SEP_RAW = '\n[[[§]]]\n';
const SEP_REGEX = /\s*\[\[\[\s*§\s*\]\]\]\s*/g;
const MAX_CACHE_ENTRIES = 1500;

const originalTextMap = new WeakMap<Text, string>();
const originalAttrMap = new WeakMap<Element, Record<string, string>>();
const memoryCache = new Map<string, Map<string, string>>();
const inflightStrings = new Map<string, Promise<string>>();

function getLangCache(lang: string): Map<string, string> {
  let cache = memoryCache.get(lang);
  if (cache) return cache;
  cache = new Map<string, string>();
  try {
    const raw = localStorage.getItem(`droga365_dom_tr_${lang}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, string>;
      for (const [k, v] of Object.entries(parsed)) {
        cache.set(k, v);
      }
    }
  } catch {
    // Ignore storage quota/parse errors
  }
  memoryCache.set(lang, cache);
  return cache;
}

function persistLangCache(lang: string) {
  const cache = memoryCache.get(lang);
  if (!cache) return;
  try {
    const entries = Array.from(cache.entries());
    const trimmed = entries.length > MAX_CACHE_ENTRIES
      ? entries.slice(entries.length - MAX_CACHE_ENTRIES)
      : entries;
    const obj: Record<string, string> = {};
    for (const [k, v] of trimmed) obj[k] = v;
    localStorage.setItem(`droga365_dom_tr_${lang}`, JSON.stringify(obj));
  } catch {
    // Ignore quota errors
  }
}

function shouldSkipElement(el: Element | null): boolean {
  let cur: Element | null = el;
  while (cur) {
    if (SKIP_TAGS.has(cur.tagName)) return true;
    if (cur.getAttribute('data-no-translate') === 'true') return true;
    if (cur.getAttribute('translate') === 'no') return true;
    if (cur.classList?.contains('notranslate')) return true;
    if (cur.getAttribute('contenteditable') === 'true') return true;
    cur = cur.parentElement;
  }
  return false;
}

function isTranslatableString(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length < 2) return false;
  // Must contain at least two letters (skip pure numbers, dates, URLs, emails, emojis, symbols)
  if (!/[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ]{2,}/.test(trimmed)) return false;
  if (/^(https?:\/\/|www\.|mailto:)/i.test(trimmed)) return false;
  if (/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(trimmed)) return false;
  // Skip short brand codes / technical abbreviations
  if (/^(WnR365|RHZ365|noweRHZ|Biblia365|Droga365|eMBiK365?|Peligrim365|APK|AAB|IPA|PWA|PDF|EPUB|DOCX|POD|QR|AI|CMYK|RGBA|HD|3D|24\/7|KB|MB|GB)$/i.test(trimmed)) {
    return false;
  }
  return true;
}

async function fetchBatchTranslation(texts: string[], targetLang: string): Promise<string[]> {
  if (texts.length === 0) return [];
  const joined = texts.join(SEP_RAW);

  // Engine 1: Google Translate GTX (fast, supports sl=auto)
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(joined)}`;
    const res = await fetch(url);
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json) && Array.isArray(json[0])) {
        const full = json[0].map((part: any) => (Array.isArray(part) ? part[0] : '')).join('');
        const parts = full.split(SEP_REGEX);
        if (parts.length === texts.length) {
          return parts.map((p: string, idx: number) => p.trim() || texts[idx]);
        }
      }
    }
  } catch {
    // Fallback below
  }

  // Fallback: translate individually (parallel, limited)
  return Promise.all(
    texts.map(async (item) => {
      try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(item)}`;
        const res = await fetch(url);
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json) && Array.isArray(json[0])) {
            const full = json[0].map((part: any) => (Array.isArray(part) ? part[0] : '')).join('').trim();
            if (full) return full;
          }
        }
      } catch {
        // Keep original
      }
      return item;
    })
  );
}

async function translateStringsCached(uniqueTexts: string[], targetLang: string): Promise<void> {
  const cache = getLangCache(targetLang);
  const missing: string[] = [];
  const waiting: Promise<string>[] = [];

  for (const text of uniqueTexts) {
    if (cache.has(text)) continue;
    const inflightKey = `${targetLang}::${text}`;
    const existing = inflightStrings.get(inflightKey);
    if (existing) {
      waiting.push(existing);
    } else {
      missing.push(text);
    }
  }

  if (missing.length > 0) {
    // Split into smart batches <= 1400 chars and <= 20 items
    const batches: string[][] = [];
    let currentBatch: string[] = [];
    let currentLen = 0;

    for (const str of missing) {
      if (currentBatch.length >= 20 || (currentLen + str.length > 1400 && currentBatch.length > 0)) {
        batches.push(currentBatch);
        currentBatch = [];
        currentLen = 0;
      }
      currentBatch.push(str);
      currentLen += str.length + SEP_RAW.length;
    }
    if (currentBatch.length > 0) batches.push(currentBatch);

    // Run up to 3 batches concurrently
    for (let i = 0; i < batches.length; i += 3) {
      const slice = batches.slice(i, i + 3);
      await Promise.all(
        slice.map(async (batch) => {
          const batchPromise = fetchBatchTranslation(batch, targetLang);
          batch.forEach((src, idx) => {
            inflightStrings.set(
              `${targetLang}::${src}`,
              batchPromise.then((res) => res[idx] || src)
            );
          });
          try {
            const results = await batchPromise;
            batch.forEach((src, idx) => {
              const translated = results[idx] || src;
              cache.set(src, translated);
              inflightStrings.delete(`${targetLang}::${src}`);
            });
          } catch {
            batch.forEach((src) => inflightStrings.delete(`${targetLang}::${src}`));
          }
        })
      );
    }
    persistLangCache(targetLang);
  }

  if (waiting.length > 0) {
    await Promise.allSettled(waiting);
  }
}

function preserveEdgeWhitespace(original: string, translatedCore: string): string {
  const leading = original.match(/^\s*/)?.[0] || '';
  const trailing = original.match(/\s*$/)?.[0] || '';
  return `${leading}${translatedCore}${trailing}`;
}

export function attachDomAutoTranslator(
  root: HTMLElement,
  targetLang: string,
  onStatusChange?: (translating: boolean) => void
): () => void {
  let cancelled = false;
  let debounceTimer: number | null = null;
  let isApplying = false;

  const restorePolish = () => {
    isApplying = true;
    try {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode() as Text | null;
      while (node) {
        const orig = originalTextMap.get(node);
        if (orig !== undefined && node.nodeValue !== orig) {
          node.nodeValue = orig;
        }
        node = walker.nextNode() as Text | null;
      }
      root.querySelectorAll('[placeholder], [title]').forEach((el) => {
        const saved = originalAttrMap.get(el);
        if (!saved) return;
        for (const [attr, val] of Object.entries(saved)) {
          if (el.getAttribute(attr) !== val) el.setAttribute(attr, val);
        }
      });
    } finally {
      isApplying = false;
    }
  };

  if (!targetLang || targetLang === 'pl') {
    restorePolish();
    onStatusChange?.(false);
    return () => {};
  }

  const runPass = async () => {
    if (cancelled) return;

    const textNodes: { node: Text; orig: string; core: string }[] = [];
    const attrTargets: { el: Element; attr: string; orig: string; core: string }[] = [];
    const uniqueToTranslate = new Set<string>();
    const cache = getLangCache(targetLang);

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode() as Text | null;
    while (node) {
      const parent = node.parentElement;
      if (parent && !shouldSkipElement(parent)) {
        let orig = originalTextMap.get(node);
        const currentVal = node.nodeValue || '';
        if (orig === undefined) {
          orig = currentVal;
          originalTextMap.set(node, orig);
        } else {
          // If React updated the text node to a brand-new string (not our cached translation), capture new original
          const cachedForOrig = cache.get(orig.trim());
          const expected = cachedForOrig ? preserveEdgeWhitespace(orig, cachedForOrig) : orig;
          if (currentVal !== expected && currentVal !== orig) {
            orig = currentVal;
            originalTextMap.set(node, orig);
          }
        }
        const core = orig.trim();
        if (isTranslatableString(core)) {
          textNodes.push({ node, orig, core });
          uniqueToTranslate.add(core);
        }
      }
      node = walker.nextNode() as Text | null;
    }

    root.querySelectorAll('input[placeholder], textarea[placeholder], [title]').forEach((el) => {
      if (shouldSkipElement(el)) return;
      let saved = originalAttrMap.get(el);
      if (!saved) {
        saved = {};
        originalAttrMap.set(el, saved);
      }
      for (const attr of ['placeholder', 'title']) {
        const val = el.getAttribute(attr);
        if (!val) continue;
        if (saved[attr] === undefined) {
          saved[attr] = val;
        }
        const core = saved[attr].trim();
        if (isTranslatableString(core)) {
          attrTargets.push({ el, attr, orig: saved[attr], core });
          uniqueToTranslate.add(core);
        }
      }
    });

    const missingCount = Array.from(uniqueToTranslate).filter((s) => !cache.has(s)).length;
    if (missingCount > 0) {
      onStatusChange?.(true);
      await translateStringsCached(Array.from(uniqueToTranslate), targetLang);
      if (cancelled) return;
      onStatusChange?.(false);
    }

    isApplying = true;
    try {
      for (const item of textNodes) {
        const translated = cache.get(item.core);
        if (!translated) continue;
        const formatted = preserveEdgeWhitespace(item.orig, translated);
        if (item.node.nodeValue !== formatted) {
          item.node.nodeValue = formatted;
        }
      }
      for (const item of attrTargets) {
        const translated = cache.get(item.core);
        if (!translated) continue;
        if (item.el.getAttribute(item.attr) !== translated) {
          item.el.setAttribute(item.attr, translated);
        }
      }
    } finally {
      isApplying = false;
    }
  };

  const schedulePass = () => {
    if (cancelled || isApplying) return;
    if (debounceTimer !== null) window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      debounceTimer = null;
      runPass().catch(() => onStatusChange?.(false));
    }, 180);
  };

  // Initial pass
  runPass().catch(() => onStatusChange?.(false));

  const observer = new MutationObserver(() => {
    if (!isApplying) schedulePass();
  });
  observer.observe(root, {
    childList: true,
    subtree: true,
    characterData: true
  });

  return () => {
    cancelled = true;
    if (debounceTimer !== null) window.clearTimeout(debounceTimer);
    observer.disconnect();
    onStatusChange?.(false);
  };
}
