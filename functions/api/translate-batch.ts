interface Env {
  GEMINI_API_KEY?: string;
}

function parseDictChromeResponse(json: unknown, expectedLen: number): string[] | null {
  if (!Array.isArray(json)) return null;
  // When sl=auto and single q: [["translated", "pl"]]
  // When sl=auto and multiple q: [["t1", "pl"], ["t2", "pl"], ...]
  // When sl=pl and multiple q: ["t1", "t2", ...]
  if (json.length === expectedLen) {
    const out = json.map((item) => {
      if (typeof item === 'string') return item.trim();
      if (Array.isArray(item) && typeof item[0] === 'string') return item[0].trim();
      return '';
    });
    if (out.every((s) => s.length > 0)) return out;
  }
  if (expectedLen === 1 && json.length >= 1) {
    const first = json[0];
    if (typeof first === 'string' && first.trim()) return [first.trim()];
    if (Array.isArray(first) && typeof first[0] === 'string' && first[0].trim()) return [first[0].trim()];
  }
  return null;
}

async function translateViaGoogleMultiQ(
  host: string,
  texts: string[],
  targetLang: string
): Promise<string[] | null> {
  const params = new URLSearchParams();
  params.set('client', 'dict-chrome-ex');
  params.set('sl', 'auto');
  params.set('tl', targetLang);
  for (const t of texts) {
    params.append('q', t);
  }

  const url = `${host}/translate_a/t?${params.toString()}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
    }
  });
  if (!res.ok) return null;
  const json = await res.json();
  return parseDictChromeResponse(json, texts.length);
}

async function translateViaMyMemoryItems(texts: string[], targetLang: string): Promise<string[] | null> {
  // MyMemory supports up to ~500 chars per query; translate concurrently in small chunks
  const out: string[] = [];
  for (let i = 0; i < texts.length; i += 5) {
    const slice = texts.slice(i, i + 5);
    const translatedSlice = await Promise.all(
      slice.map(async (item) => {
        const clipped = item.length > 480 ? item.slice(0, 480) : item;
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clipped)}&langpair=pl|${encodeURIComponent(targetLang)}`;
        const res = await fetch(url);
        if (!res.ok) return null;
        const data = (await res.json()) as any;
        const tr = data?.responseData?.translatedText;
        if (!tr || typeof tr !== 'string' || tr.includes('MYMEMORY WARNING')) return null;
        return tr.trim();
      })
    );
    if (translatedSlice.some((x) => !x)) return null;
    out.push(...(translatedSlice as string[]));
  }
  return out.length === texts.length ? out : null;
}

async function translateViaGemini(texts: string[], targetLang: string, apiKey: string): Promise<string[] | null> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;
  const prompt = `Translate each string in this JSON array into language code "${targetLang}". Return ONLY a valid JSON array of strings of the exact same length (${texts.length}).\n\n${JSON.stringify(texts)}`;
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

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    const body = (await context.request.json()) as { targetLang?: string; texts?: unknown };
    const targetLang = String(body?.targetLang || '').trim().toLowerCase();
    const rawTexts = Array.isArray(body?.texts) ? body.texts : [];

    if (!targetLang || targetLang === 'pl' || rawTexts.length === 0) {
      return Response.json({ success: true, translations: rawTexts, engine: 'passthrough' });
    }

    const texts = rawTexts.slice(0, 30).map((t) => String(t ?? ''));

    const engines: { name: string; fn: () => Promise<string[] | null> }[] = [
      { name: 'google-clients5-multiq', fn: () => translateViaGoogleMultiQ('https://clients5.google.com', texts, targetLang) },
      { name: 'google-apis-multiq', fn: () => translateViaGoogleMultiQ('https://translate.googleapis.com', texts, targetLang) },
      { name: 'mymemory', fn: () => translateViaMyMemoryItems(texts, targetLang) }
    ];

    if (context.env?.GEMINI_API_KEY) {
      engines.unshift({
        name: 'gemini',
        fn: () => translateViaGemini(texts, targetLang, context.env.GEMINI_API_KEY!)
      });
    }

    for (const engine of engines) {
      try {
        const result = await engine.fn();
        if (result && result.length === texts.length) {
          return Response.json(
            { success: true, translations: result, engine: engine.name },
            { headers: { 'Cache-Control': 'public, max-age=86400' } }
          );
        }
      } catch {
        // Move to next engine
      }
    }

    return Response.json(
      { success: false, translations: null, error: 'All translation engines temporarily busy' },
      { status: 503 }
    );
  } catch (err: any) {
    return Response.json(
      { success: false, error: err?.message || 'Invalid request' },
      { status: 400 }
    );
  }
};
