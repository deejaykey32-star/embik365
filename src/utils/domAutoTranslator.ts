/**
 * Universal, React-safe DOM Auto-Translator for all 16 languages (v2 — Edge-backed).
 *
 * - Uses server-side /api/translate-batch (Cloudflare Edge with 4-engine failover:
 *   Gemini / Google GTX / Google Clients5 / Lingva / MyMemory) to avoid browser IP 429 blocks.
 * - Never caches failed/untranslated responses (prevents poisoning localStorage).
 * - Never inserts/removes DOM nodes (only updates Text.nodeValue & placeholder/title).
 * - Preserves original source text in WeakMaps so switching languages is lossless and reversible.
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

const CACHE_PREFIX = 'droga365_dom_tr_v2_';
const MAX_CACHE_ENTRIES = 2000;

const originalTextMap = new WeakMap<Text, string>();
const originalAttrMap = new WeakMap<Element, Record<string, string>>();
const memoryCache = new Map<string, Map<string, string>>();
const inflightStrings = new Map<string, Promise<string | null>>();

// Clean up any poisoned v1 cache entries on startup
try {
  const toRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('droga365_dom_tr_') && !k.startsWith(CACHE_PREFIX)) {
      toRemove.push(k);
    }
  }
  toRemove.forEach((k) => localStorage.removeItem(k));
} catch {
  // Ignore storage errors
}

function getLangCache(lang: string): Map<string, string> {
  let cache = memoryCache.get(lang);
  if (cache) return cache;
  cache = new Map<string, string>();
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${lang}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, string>;
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'string' && v.trim()) cache.set(k, v);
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
    const entries = Array.from(cache.entries()).filter(([key, value]) => key.length <= 600 && value.length <= 800);
    const trimmed = entries.length > MAX_CACHE_ENTRIES
      ? entries.slice(entries.length - MAX_CACHE_ENTRIES)
      : entries;
    const obj: Record<string, string> = {};
    for (const [k, v] of trimmed) obj[k] = v;
    localStorage.setItem(`${CACHE_PREFIX}${lang}`, JSON.stringify(obj));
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

/** Long scripture quotes exceed the model window, so they are translated in pieces and joined. */
export function splitLongQuote(text: string, maxLen = 450): string[] {
  if (text.length <= maxLen) return [text];
  const chunks: string[] = [];
  const blocks = text.split(/\n+/);
  for (const block of blocks) {
    const para = block.trim();
    if (!para) continue;
    if (para.length <= maxLen) {
      chunks.push(para);
      continue;
    }
    const sentences = para.split(/(?<=[.!?])\s+/);
    let current = '';
    for (const sentence of sentences) {
      if (!current) current = sentence;
      else if (current.length + 1 + sentence.length <= maxLen) current += ' ' + sentence;
      else {
        chunks.push(current);
        current = sentence;
      }
    }
    if (current) {
      if (current.length > maxLen) {
        for (let i = 0; i < current.length; i += maxLen) chunks.push(current.slice(i, i + maxLen));
      } else chunks.push(current);
    }
  }
  return chunks.length > 0 ? chunks : [text];
}

function isTranslatableString(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length < 2) return false;
  if (!/[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ]{2,}/.test(trimmed)) return false;
  if (/^(https?:\/\/|www\.|mailto:)/i.test(trimmed)) return false;
  if (/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(trimmed)) return false;
  if (/^(WnR365|RHZ365|noweRHZ|Biblia365|Droga365|eMBiK365?|Peligrim365|APK|AAB|IPA|PWA|PDF|EPUB|DOCX|POD|QR|AI|CMYK|RGBA|HD|3D|24\/7|KB|MB|GB)$/i.test(trimmed)) {
    return false;
  }
  return true;
}

const offlinePackLoaded = new Set<string>();

async function ensureOfflinePack(lang: string): Promise<void> {
  if (!lang || lang === 'pl' || offlinePackLoaded.has(lang)) return;
  offlinePackLoaded.add(lang);
  try {
    const res = await fetch(`/i18n/dom/${encodeURIComponent(lang)}.json`);
    if (!res.ok) return;
    const data = (await res.json()) as Record<string, string>;
    const cache = getLangCache(lang);
    for (const [source, translated] of Object.entries(data)) {
      if (source && typeof translated === 'string' && translated.trim() && !cache.has(source)) {
        cache.set(source, translated);
      }
    }
  } catch {
    // Offline pack is optional until the build has generated it.
  }
}

async function fetchBatchTranslation(texts: string[], targetLang: string): Promise<string[] | null> {
  if (texts.length === 0) return [];

  // 1. Primary: Cloudflare Edge /api/translate-batch (multi-engine failover, no residential IP 429)
  try {
    const res = await fetch('/api/translate-batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetLang, texts })
    });
    if (res.ok) {
      const data = (await res.json()) as { success?: boolean; translations?: string[] };
      if (data?.success && Array.isArray(data.translations) && data.translations.length === texts.length) {
        return data.translations;
      }
    }
  } catch {
    // Fallback below (e.g. local Vite dev server without Pages Functions)
  }

  // 2. Fallback: direct client-side MyMemory (runs from user's own IP, works even if datacenter IPs are throttled)
  const results: (string | null)[] = new Array(texts.length).fill(null);
  const CONCURRENCY = 4;
  for (let start = 0; start < texts.length; start += CONCURRENCY) {
    const slice = texts.slice(start, start + CONCURRENCY);
    await Promise.all(
      slice.map(async (item, offset) => {
        try {
          const parts = splitLongQuote(item, 450);
          const translatedParts: string[] = [];
          for (const part of parts) {
            const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(part)}&langpair=pl|${encodeURIComponent(targetLang)}&de=kontakt@widokinaraj.pl`;
            const res = await fetch(url);
            if (!res.ok) return;
            const data = (await res.json()) as any;
            const tr = data?.responseData?.translatedText;
            if (!tr || typeof tr !== 'string' || tr.includes('MYMEMORY WARNING') || tr.includes('QUERY LENGTH LIMIT')) return;
            translatedParts.push(tr.trim());
          }
          results[start + offset] = translatedParts.join(' ');
        } catch {
          // leave null
        }
      })
    );
  }
  if (results.some(Boolean)) {
    return results.map((r, i) => r ?? '');
  }

  return null;
}

async function translateStringsCached(
  uniqueTexts: string[],
  targetLang: string,
  onBatchReady?: () => void
): Promise<void> {
  await ensureOfflinePack(targetLang);
  const cache = getLangCache(targetLang);
  const missing: string[] = [];
  const waiting: Promise<string | null>[] = [];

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
    const assembly = new Map<string, string[]>();
    const pieces: string[] = [];
    for (const text of missing) {
      const chunks = splitLongQuote(text, 450);
      if (chunks.length > 1) assembly.set(text, chunks);
      pieces.push(...chunks);
    }

    const batches: string[][] = [];
    let currentBatch: string[] = [];
    let currentLen = 0;

    for (const str of pieces) {
      if (currentBatch.length >= 12 || (currentLen + str.length > 1000 && currentBatch.length > 0)) {
        batches.push(currentBatch);
        currentBatch = [];
        currentLen = 0;
      }
      currentBatch.push(str);
      currentLen += str.length + 4;
    }
    if (currentBatch.length > 0) batches.push(currentBatch);

    let anySaved = false;
    // Stream up to 3 smaller batches concurrently and paint each batch immediately on arrival
    for (let i = 0; i < batches.length; i += 3) {
      const slice = batches.slice(i, i + 3);
      await Promise.all(
        slice.map(async (batch) => {
          const batchPromise = fetchBatchTranslation(batch, targetLang);
          batch.forEach((src, idx) => {
            inflightStrings.set(
              `${targetLang}::${src}`,
              batchPromise.then((res) => (res ? res[idx] : null))
            );
          });
          try {
            const results = await batchPromise;
            if (results) {
              let batchChanged = false;
              batch.forEach((src, idx) => {
                const translated = results[idx];
                if (translated && translated.trim()) {
                  cache.set(src, translated);
                  anySaved = true;
                  batchChanged = true;
                }
              });
              assembly.forEach((chunks, source) => {
                if (cache.has(source)) return;
                if (chunks.every((chunk) => cache.get(chunk)?.trim())) {
                  cache.set(source, chunks.map((chunk) => cache.get(chunk)!.trim()).join(' '));
                  anySaved = true;
                  batchChanged = true;
                }
              });
              if (batchChanged) onBatchReady?.();
            }
          } finally {
            batch.forEach((src) => inflightStrings.delete(`${targetLang}::${src}`));
          }
        })
      );
    }
    if (anySaved) persistLangCache(targetLang);
  }

  if (waiting.length > 0) {
    await Promise.allSettled(waiting);
    onBatchReady?.();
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

    const applyCachedToDom = () => {
      if (cancelled) return;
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

    // 1. Instant 0ms pass for all already-cached strings (smooth immediate switch!)
    applyCachedToDom();

    // 2. Fetch remaining missing strings and stream each batch directly into DOM
    const missingCount = Array.from(uniqueToTranslate).filter((s) => !cache.has(s)).length;
    if (missingCount > 0) {
      onStatusChange?.(true);
      await translateStringsCached(Array.from(uniqueToTranslate), targetLang, applyCachedToDom);
      if (cancelled) return;
      onStatusChange?.(false);
      applyCachedToDom();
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
