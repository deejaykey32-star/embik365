interface Env {
  GEMINI_API_KEY?: string;
}

const NL_MARKER = ' ␤ ';

function encodeForLines(texts: string[]): string {
  return texts.map((t) => t.replace(/\r?\n/g, NL_MARKER)).join('\n');
}

function decodeFromLines(raw: string, expectedLen: number): string[] | null {
  const lines = raw.split(/\r?\n/);
  if (lines.length !== expectedLen) return null;
  return lines.map((line) => line.replace(/\s*␤\s*/g, '\n').trim());
}

async function translateViaGoogleGtx(texts: string[], targetLang: string): Promise<string[] | null> {
  const joined = encodeForLines(texts);
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(joined)}`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Droga365Translator/1.0)' }
  });
  if (!res.ok) return null;
  const json = (await res.json()) as any;
  if (!Array.isArray(json) || !Array.isArray(json[0])) return null;
  const full = json[0].map((part: any) => (Array.isArray(part) ? part[0] : '')).join('');
  return decodeFromLines(full, texts.length);
}

async function translateViaGoogleClients5(texts: string[], targetLang: string): Promise<string[] | null> {
  const joined = encodeForLines(texts);
  const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=auto&tl=${encodeURIComponent(targetLang)}&q=${encodeURIComponent(joined)}`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Droga365Translator/1.0)' }
  });
  if (!res.ok) return null;
  const json = (await res.json()) as any;
  let full = '';
  if (Array.isArray(json) && json.length > 0) {
    if (Array.isArray(json[0])) {
      full = typeof json[0][0] === 'string' ? json[0][0] : json[0].join('');
    } else if (typeof json[0] === 'string') {
      full = json[0];
    }
  }
  if (!full) return null;
  return decodeFromLines(full, texts.length);
}

async function translateViaMyMemory(texts: string[], targetLang: string): Promise<string[] | null> {
  // MyMemory has a ~500 char per request limit; translate small sub-batches
  const results: string[] = [];
  let sub: string[] = [];
  let subLen = 0;

  const flushSub = async (): Promise<boolean> => {
    if (sub.length === 0) return true;
    const joined = encodeForLines(sub);
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(joined)}&langpair=pl|${encodeURIComponent(targetLang)}`;
    const res = await fetch(url);
    if (!res.ok) return false;
    const data = (await res.json()) as any;
    const translated = data?.responseData?.translatedText;
    if (!translated || typeof translated !== 'string' || translated.includes('MYMEMORY WARNING')) {
      return false;
    }
    const decoded = decodeFromLines(translated, sub.length);
    if (!decoded) return false;
    results.push(...decoded);
    sub = [];
    subLen = 0;
    return true;
  };

  for (const t of texts) {
    if (sub.length > 0 && (subLen + t.length > 420 || sub.length >= 6)) {
      if (!(await flushSub())) return null;
    }
    sub.push(t);
    subLen += t.length + 2;
  }
  if (!(await flushSub())) return null;
  return results.length === texts.length ? results : null;
}

async function translateViaLingva(texts: string[], targetLang: string): Promise<string[] | null> {
  const joined = encodeForLines(texts);
  const hosts = ['https://lingva.ml', 'https://lingva.lunar.icu'];
  for (const host of hosts) {
    try {
      const url = `${host}/api/v1/auto/${encodeURIComponent(targetLang)}/${encodeURIComponent(joined)}`;
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = (await res.json()) as any;
      if (data?.translation && typeof data.translation === 'string') {
        const decoded = decodeFromLines(data.translation, texts.length);
        if (decoded) return decoded;
      }
    } catch {
      // try next mirror
    }
  }
  return null;
}

async function translateViaGemini(texts: string[], targetLang: string, apiKey: string): Promise<string[] | null> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;
  const prompt = `Translate each string in the following JSON array into language code "${targetLang}". Preserve meaning, tone, and formatting. Return ONLY a valid JSON array of strings of the exact same length (${texts.length}), with no markdown fences or extra text.\n\n${JSON.stringify(texts)}`;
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

    const texts = rawTexts.slice(0, 40).map((t) => String(t ?? ''));

    // Try engines in order of speed & reliability
    const engines: { name: string; fn: () => Promise<string[] | null> }[] = [
      { name: 'google-gtx', fn: () => translateViaGoogleGtx(texts, targetLang) },
      { name: 'google-clients5', fn: () => translateViaGoogleClients5(texts, targetLang) },
      { name: 'lingva', fn: () => translateViaLingva(texts, targetLang) },
      { name: 'mymemory', fn: () => translateViaMyMemory(texts, targetLang) }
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
