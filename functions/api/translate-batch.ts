interface Env {
  GEMINI_API_KEY?: string;
  AI?: {
    run: (model: string, input: Record<string, unknown>) => Promise<any>;
  };
}

const NL_MARKER = ' ␤ ';

// M2M100-1.2B supports ISO 639-1 codes directly (pl, en, es, it, de, fr, pt, uk, cs, sk, hu, ro, lt, el, ru)
const M2M100_SUPPORTED = new Set([
  'en', 'es', 'it', 'de', 'fr', 'pt', 'uk', 'cs', 'sk', 'hu', 'ro', 'lt', 'el', 'ru'
]);

async function translateSingleWorkersAi(
  ai: NonNullable<Env['AI']>,
  text: string,
  targetLang: string
): Promise<string | null> {
  if (!M2M100_SUPPORTED.has(targetLang)) return null;
  const res = await ai.run('@cf/meta/m2m100-1.2b', {
    text,
    source_lang: 'pl',
    target_lang: targetLang
  });
  const translated = res?.translated_text;
  return typeof translated === 'string' && translated.trim() ? translated.trim() : null;
}

/** M2M100 keeps only the first few hundred tokens, so a long scripture quote must be split. */
async function translateLongWorkersAi(
  ai: NonNullable<Env['AI']>,
  text: string,
  targetLang: string
): Promise<string | null> {
  const parts = splitForMyMemory(text, 420);
  const out: string[] = [];
  for (const part of parts) {
    const translated = await translateSingleWorkersAi(ai, part, targetLang);
    if (!translated) return null;
    out.push(translated);
  }
  return out.join(' ');
}

function splitForMyMemory(text: string, maxLen = 450): string[] {
  if (text.length <= maxLen) return [text];
  const sentences = text.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let cur = '';
  for (const s of sentences) {
    if (!cur) {
      cur = s;
    } else if (cur.length + 1 + s.length <= maxLen) {
      cur += ' ' + s;
    } else {
      chunks.push(cur);
      cur = s;
    }
  }
  if (cur) {
    if (cur.length > maxLen) {
      for (let i = 0; i < cur.length; i += maxLen) {
        chunks.push(cur.slice(i, i + maxLen));
      }
    } else {
      chunks.push(cur);
    }
  }
  return chunks;
}

async function translateSingleMyMemory(text: string, targetLang: string): Promise<string | null> {
  const chunks = splitForMyMemory(text, 450);
  const out: string[] = [];
  for (const chunk of chunks) {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=pl|${encodeURIComponent(targetLang)}&de=kontakt@widokinaraj.pl`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = (await res.json()) as any;
    const tr = data?.responseData?.translatedText;
    if (!tr || typeof tr !== 'string' || tr.includes('MYMEMORY WARNING') || tr.includes('QUERY LENGTH LIMIT')) {
      return null;
    }
    out.push(tr.trim());
  }
  return out.join(' ');
}

async function translateViaGoogleGtxBatch(texts: string[], targetLang: string): Promise<string[] | null> {
  const joined = texts.map((t) => t.replace(/\r?\n/g, NL_MARKER)).join('\n');
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=pl&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(joined)}`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  });
  if (!res.ok) return null;
  const json = (await res.json()) as any;
  if (!Array.isArray(json) || !Array.isArray(json[0])) return null;
  const full = json[0].map((part: any) => (Array.isArray(part) ? part[0] : '')).join('');
  const lines = full.split(/\r?\n/);
  if (lines.length !== texts.length) return null;
  return lines.map((line: string) => line.replace(/\s*␤\s*/g, '\n').trim());
}

async function translateViaGemini(texts: string[], targetLang: string, apiKey: string): Promise<string[] | null> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;
  const prompt = `Translate each string in the following JSON array from Polish into language code "${targetLang}". Return ONLY a valid JSON array of strings of exact length ${texts.length}, no markdown.\n\n${JSON.stringify(texts)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.1, responseMimeType: 'application/json' }
    })
  });
  if (!res.ok) return null;
  const json = (await res.json()) as any;
  const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) return null;
  const parsed = JSON.parse(raw);
  if (Array.isArray(parsed) && parsed.length === texts.length) {
    return parsed.map((item, idx) => (typeof item === 'string' && item.trim() ? item : texts[idx]));
  }
  return null;
}

async function hashKey(str: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf))
    .slice(0, 16)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    const body = (await context.request.json()) as { targetLang?: string; texts?: unknown };
    const targetLang = String(body?.targetLang || '').trim().toLowerCase();
    const rawTexts = Array.isArray(body?.texts) ? body.texts : [];

    if (!targetLang || targetLang === 'pl' || rawTexts.length === 0) {
      return Response.json({ success: true, translations: rawTexts, engine: 'passthrough' });
    }

    const texts = rawTexts.slice(0, 30).map((t) => String(t ?? ''));
    const cache = (caches as unknown as { default?: Cache }).default;

    const results: (string | null)[] = new Array(texts.length).fill(null);
    const cacheKeys: string[] = [];
    const missIndices: number[] = [];

    await Promise.all(
      texts.map(async (txt, idx) => {
        const h = await hashKey(`${targetLang}::${txt}`);
        const keyUrl = `https://tr-cache.widokinaraj.pl/v3/${targetLang}/${h}`;
        cacheKeys[idx] = keyUrl;
        if (cache) {
          const hit = await cache.match(keyUrl);
          if (hit) {
            results[idx] = await hit.text();
            return;
          }
        }
        missIndices.push(idx);
      })
    );

    let engineUsed = 'edge-cache';

    if (missIndices.length > 0) {
      const missTexts = missIndices.map((i) => texts[i]);
      let batchTranslated: string[] | null = null;

      // 1. Gemini API (if secret configured)
      if (context.env?.GEMINI_API_KEY) {
        try {
          batchTranslated = await translateViaGemini(missTexts, targetLang, context.env.GEMINI_API_KEY);
          if (batchTranslated) engineUsed = 'gemini';
        } catch {
          batchTranslated = null;
        }
      }

      // 2. Cloudflare Workers AI (@cf/meta/m2m100-1.2b — built-in, zero IP rate limits!)
      if (!batchTranslated && context.env?.AI && M2M100_SUPPORTED.has(targetLang)) {
        engineUsed = 'workers-ai-m2m100';
        const CONCURRENCY = 2;
        for (let start = 0; start < missIndices.length; start += CONCURRENCY) {
          const slice = missIndices.slice(start, start + CONCURRENCY);
          await Promise.all(
            slice.map(async (origIdx) => {
              try {
                const source = texts[origIdx];
                const tr = source.length > 420
                  ? await translateLongWorkersAi(context.env.AI!, source, targetLang)
                  : await translateSingleWorkersAi(context.env.AI!, source, targetLang);
                if (tr) results[origIdx] = tr;
              } catch {
                // fallback below
              }
            })
          );
        }
      }

      if (batchTranslated) {
        missIndices.forEach((origIdx, j) => {
          results[origIdx] = batchTranslated![j];
        });
      }

      // 3. Fallback for any remaining untranslated strings (e.g. Latin 'la' or if AI binding missing)
      const stillMissing = missIndices.filter((i) => !results[i]);
      if (stillMissing.length > 0) {
        try {
          const expanded: string[] = [];
          const spans: { origIdx: number; count: number }[] = [];
          for (const origIdx of stillMissing) {
            const parts = splitForMyMemory(texts[origIdx], 800);
            spans.push({ origIdx, count: parts.length });
            expanded.push(...parts);
          }
          const gtx = await translateViaGoogleGtxBatch(expanded, targetLang);
          if (gtx && gtx.length === expanded.length) {
            engineUsed = 'google-gtx';
            let cursor = 0;
            for (const span of spans) {
              results[span.origIdx] = gtx.slice(cursor, cursor + span.count).join(' ');
              cursor += span.count;
            }
          }
        } catch {
          // try MyMemory
        }
      }

      const finalMissing = missIndices.filter((i) => !results[i]);
      if (finalMissing.length > 0) {
        engineUsed = 'mymemory';
        const CONCURRENCY = 5;
        for (let start = 0; start < finalMissing.length; start += CONCURRENCY) {
          const slice = finalMissing.slice(start, start + CONCURRENCY);
          await Promise.all(
            slice.map(async (origIdx) => {
              try {
                const tr = await translateSingleMyMemory(texts[origIdx], targetLang);
                if (tr) results[origIdx] = tr;
              } catch {
                // leave null
              }
            })
          );
        }
      }

      // 4. Cache successful translations on Cloudflare Edge for 30 days
      if (cache) {
        const writes: Promise<void>[] = [];
        for (const origIdx of missIndices) {
          const tr = results[origIdx];
          if (tr) {
            writes.push(
              cache.put(
                cacheKeys[origIdx],
                new Response(tr, {
                  headers: {
                    'Content-Type': 'text/plain; charset=utf-8',
                    'Cache-Control': 'public, max-age=2592000'
                  }
                })
              )
            );
          }
        }
        context.waitUntil(Promise.allSettled(writes));
      }
    }

    const translatedCount = results.filter(Boolean).length;
    if (translatedCount === 0) {
      return Response.json(
        { success: false, translations: null, error: 'Translation engines temporarily unavailable' },
        { status: 503 }
      );
    }

    return Response.json({
      success: true,
      translations: results.map((r, i) => r ?? texts[i]),
      translatedCount,
      engine: engineUsed
    });
  } catch (err: any) {
    return Response.json(
      { success: false, error: err?.message || 'Invalid request' },
      { status: 400 }
    );
  }
};
