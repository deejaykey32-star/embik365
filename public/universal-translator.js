/**
 * Droga365 / Widoki na Raj — Universal Cross-App Auto-Translator (v2 — Fast, Anti-Freeze, Same-Origin)
 * Powers ALL /embedded/* apps and external *.pages.dev micro-apps across all 16 languages.
 */
(function () {
  var host = (window.location.hostname || '').toLowerCase();
  var isMainOrigin =
    host === 'widokinaraj.pl' ||
    host === 'viewsofparadise.pl' ||
    host === 'wnr365.pages.dev' ||
    host.endsWith('.wnr365.pages.dev') ||
    host === 'localhost' ||
    host === '127.0.0.1';

  var API_URL = isMainOrigin ? '/api/translate-batch' : 'https://widokinaraj.pl/api/translate-batch';
  var PACK_BASE = isMainOrigin ? '/i18n/dom/' : 'https://widokinaraj.pl/i18n/dom/';
  var CACHE_PREFIX = 'droga365_sub_tr_v2_';
  var FAILED_COOLDOWN_MS = 60000;

  var LANGS = [
    { code: 'pl', label: 'PL', name: 'Polski', flag: '🇵🇱' },
    { code: 'en', label: 'EN', name: 'English', flag: '🇬🇧' },
    { code: 'es', label: 'ES', name: 'Español', flag: '🇪🇸' },
    { code: 'it', label: 'IT', name: 'Italiano', flag: '🇮🇹' },
    { code: 'de', label: 'DE', name: 'Deutsch', flag: '🇩🇪' },
    { code: 'fr', label: 'FR', name: 'Français', flag: '🇫🇷' },
    { code: 'pt', label: 'PT', name: 'Português', flag: '🇵🇹' },
    { code: 'uk', label: 'UK', name: 'Українська', flag: '🇺🇦' },
    { code: 'la', label: 'LA', name: 'Lingua Latina', flag: '🇻🇦' },
    { code: 'cs', label: 'CS', name: 'Čeština', flag: '🇨🇿' },
    { code: 'sk', label: 'SK', name: 'Slovenčina', flag: '🇸🇰' },
    { code: 'hu', label: 'HU', name: 'Magyar', flag: '🇭🇺' },
    { code: 'ro', label: 'RO', name: 'Română', flag: '🇷🇴' },
    { code: 'lt', label: 'LT', name: 'Lietuvių', flag: '🇱🇹' },
    { code: 'el', label: 'EL', name: 'Ελληνικά', flag: '🇬🇷' },
    { code: 'ru', label: 'RU', name: 'Русский', flag: '🌐' }
  ];

  var SKIP_TAGS = {
    SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, CODE: 1, PRE: 1,
    SVG: 1, TEXTAREA: 1, INPUT: 1, IFRAME: 1, CANVAS: 1, AUDIO: 1, VIDEO: 1
  };

  var originalTextMap = new WeakMap();
  var appliedTextMap = new WeakMap();
  var originalAttrMap = new WeakMap();
  var originalDocTitle = document.title || '';
  var memoryCache = {};
  var packLoaded = {};
  var failedCooldown = {};
  var currentLang = 'pl';
  var isApplying = false;
  var isRunning = false;
  var pendingRescan = false;
  var debounceTimer = null;
  var activeController = null;

  function detectLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var urlLang = (params.get('lang') || '').trim().toLowerCase();
      if (urlLang) {
        try {
          localStorage.setItem('drogowskazy_lang', urlLang);
          localStorage.setItem('droga365_sub_lang', urlLang);
        } catch (e) {}
        return urlLang;
      }
      var savedMain = localStorage.getItem('drogowskazy_lang');
      if (savedMain) return savedMain.trim().toLowerCase();
      var savedSub = localStorage.getItem('droga365_sub_lang');
      if (savedSub) return savedSub.trim().toLowerCase();
      if (host === 'viewsofparadise.pl') return 'en';
    } catch (e) {}
    return 'pl';
  }

  function getCache(lang) {
    if (memoryCache[lang]) return memoryCache[lang];
    var map = {};
    try {
      var raw = localStorage.getItem(CACHE_PREFIX + lang);
      if (raw) map = JSON.parse(raw) || {};
    } catch (e) {}
    memoryCache[lang] = map;
    return map;
  }

  function saveCache(lang) {
    try {
      var map = memoryCache[lang];
      if (!map) return;
      var persisted = {};
      var keys = Object.keys(map).filter(function (k) {
        return k.length <= 600 && map[k] && String(map[k]).length <= 800;
      });
      var kept = keys.length > 1500 ? keys.slice(keys.length - 1500) : keys;
      kept.forEach(function (k) { persisted[k] = map[k]; });
      localStorage.setItem(CACHE_PREFIX + lang, JSON.stringify(persisted));
    } catch (e) {}
  }

  function ensurePack(lang) {
    if (!lang || lang === 'pl' || packLoaded[lang]) return Promise.resolve();
    packLoaded[lang] = true;
    return fetch(PACK_BASE + encodeURIComponent(lang) + '.json')
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (!data) return;
        var cache = getCache(lang);
        Object.keys(data).forEach(function (key) {
          if (key && data[key] && !cache[key]) cache[key] = data[key];
        });
      })
      .catch(function () {});
  }

  function splitLongQuote(text, maxLen) {
    if (text.length <= maxLen) return [text];
    var chunks = [];
    var blocks = text.split(/\n+/);
    for (var b = 0; b < blocks.length; b++) {
      var para = blocks[b].trim();
      if (!para) continue;
      if (para.length <= maxLen) {
        chunks.push(para);
        continue;
      }
      var sentences = para.split(/(?<=[.!?])\s+/);
      var current = '';
      for (var s = 0; s < sentences.length; s++) {
        var sentence = sentences[s];
        if (!current) current = sentence;
        else if (current.length + 1 + sentence.length <= maxLen) current += ' ' + sentence;
        else {
          chunks.push(current);
          current = sentence;
        }
      }
      if (current) {
        if (current.length > maxLen) {
          for (var i = 0; i < current.length; i += maxLen) chunks.push(current.slice(i, i + maxLen));
        } else chunks.push(current);
      }
    }
    return chunks.length ? chunks : [text];
  }

  function shouldSkip(el) {
    var cur = el;
    while (cur && cur.nodeType === 1) {
      if (SKIP_TAGS[cur.tagName]) return true;
      if (cur.getAttribute('data-no-translate') === 'true' || cur.getAttribute('translate') === 'no') return true;
      if (cur.classList && cur.classList.contains('notranslate')) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function isTranslatable(str) {
    var t = str.trim();
    if (t.length < 2) return false;
    if (!/[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ]{2,}/.test(t)) return false;
    if (/^(https?:\/\/|www\.|mailto:)/i.test(t)) return false;
    if (/^(WnR365|RHZ365|noweRHZ|Biblia365|Droga365|eMBiK365?|Peligrim365|Pieligrim365|WW Trinity|APK|AAB|IPA|PWA|PDF|QR|AI|CMYK|RGBA|HD|3D|24\/7|OSM|GPS|TTS)$/i.test(t)) return false;
    return true;
  }

  function preserveSpace(orig, core) {
    var l = (orig.match(/^\s*/) || [''])[0];
    var r = (orig.match(/\s*$/) || [''])[0];
    return l + core + r;
  }

  function restoreOriginal() {
    if (!document.body) return;
    isApplying = true;
    try {
      if (originalDocTitle && document.title !== originalDocTitle) {
        document.title = originalDocTitle;
      }
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var node = walker.nextNode();
      while (node) {
        var orig = originalTextMap.get(node);
        if (orig !== undefined && node.nodeValue !== orig) {
          node.nodeValue = orig;
          appliedTextMap.set(node, orig);
        }
        node = walker.nextNode();
      }
      document.body.querySelectorAll('[placeholder], [title]').forEach(function (el) {
        var saved = originalAttrMap.get(el);
        if (!saved) return;
        Object.keys(saved).forEach(function (attr) {
          if (el.getAttribute(attr) !== saved[attr]) el.setAttribute(attr, saved[attr]);
        });
      });
    } finally {
      isApplying = false;
    }
  }

  async function fetchWithTimeout(url, init, timeoutMs, parentSignal) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, timeoutMs);
    var onAbort = function () { ctrl.abort(); };
    if (parentSignal) {
      if (parentSignal.aborted) {
        clearTimeout(timer);
        throw new Error('Aborted');
      }
      parentSignal.addEventListener('abort', onAbort, { once: true });
    }
    try {
      return await fetch(url, Object.assign({}, init, { signal: ctrl.signal }));
    } finally {
      clearTimeout(timer);
      if (parentSignal) parentSignal.removeEventListener('abort', onAbort);
    }
  }

  async function translateBatch(texts, lang, signal) {
    if (signal && signal.aborted) return null;
    try {
      var res = await fetchWithTimeout(
        API_URL,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetLang: lang, texts: texts })
        },
        9000,
        signal
      );
      if (res.ok) {
        var data = await res.json();
        if (data && data.success && Array.isArray(data.translations) && data.translations.length === texts.length) {
          return data.translations;
        }
      }
    } catch (e) {
      if (signal && signal.aborted) return null;
    }

    // Fallback: client-side MyMemory
    var results = new Array(texts.length);
    var anyOk = false;
    for (var start = 0; start < texts.length; start += 3) {
      if (signal && signal.aborted) return null;
      var slice = texts.slice(start, start + 3);
      await Promise.all(
        slice.map(async function (item, offset) {
          if (signal && signal.aborted) return;
          try {
            var q = item.slice(0, 450);
            var url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(q) + '&langpair=pl|' + encodeURIComponent(lang) + '&de=kontakt@widokinaraj.pl';
            var r = await fetchWithTimeout(url, {}, 5000, signal);
            if (!r.ok) return;
            var d = await r.json();
            var tr = d && d.responseData && d.responseData.translatedText;
            if (tr && typeof tr === 'string' && !tr.includes('MYMEMORY WARNING') && !tr.includes('QUERY LENGTH LIMIT')) {
              results[start + offset] = tr.trim();
              anyOk = true;
            }
          } catch (e) {}
        })
      );
    }
    return anyOk ? results.map(function (x) { return x || ''; }) : null;
  }

  async function runPass() {
    var lang = currentLang;
    if (!document.body) return;
    if (!lang || lang === 'pl') {
      restoreOriginal();
      return;
    }
    if (isRunning) {
      pendingRescan = true;
      return;
    }
    isRunning = true;
    var signal = activeController ? activeController.signal : undefined;

    try {
      await ensurePack(lang);
      if (currentLang !== lang || (signal && signal.aborted)) return;

      var cache = getCache(lang);
      var items = [];
      var attrItems = [];
      var missingSet = {};
      var now = Date.now();

      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var node = walker.nextNode();
      while (node) {
        var parent = node.parentElement;
        if (parent && !shouldSkip(parent)) {
          var orig = originalTextMap.get(node);
          var val = node.nodeValue || '';
          var lastApplied = appliedTextMap.get(node);
          if (orig === undefined) {
            orig = val;
            originalTextMap.set(node, orig);
          } else if (val !== orig && val !== lastApplied) {
            orig = val;
            originalTextMap.set(node, orig);
          }
          var core = orig.trim();
          if (isTranslatable(core)) {
            items.push({ node: node, orig: orig, core: core });
            if (!cache[core]) {
              var cool = failedCooldown[lang + '::' + core];
              if (!cool || now >= cool) missingSet[core] = true;
            }
          }
        }
        node = walker.nextNode();
      }

      document.body.querySelectorAll('input[placeholder], textarea[placeholder], [title]').forEach(function (el) {
        if (shouldSkip(el)) return;
        var saved = originalAttrMap.get(el);
        if (!saved) {
          saved = {};
          originalAttrMap.set(el, saved);
        }
        ['placeholder', 'title'].forEach(function (attr) {
          var v = el.getAttribute(attr);
          if (!v) return;
          if (saved[attr] === undefined) saved[attr] = v;
          var core = saved[attr].trim();
          if (isTranslatable(core)) {
            attrItems.push({ el: el, attr: attr, orig: saved[attr], core: core });
            if (!cache[core]) {
              var cool = failedCooldown[lang + '::' + core];
              if (!cool || now >= cool) missingSet[core] = true;
            }
          }
        });
      });

      if (originalDocTitle && isTranslatable(originalDocTitle) && !cache[originalDocTitle.trim()]) {
        missingSet[originalDocTitle.trim()] = true;
      }

      function paint() {
        if (currentLang !== lang) return;
        isApplying = true;
        try {
          if (originalDocTitle && cache[originalDocTitle.trim()]) {
            document.title = cache[originalDocTitle.trim()];
          }
          for (var k = 0; k < items.length; k++) {
            var tr = cache[items[k].core];
            var formatted = tr ? preserveSpace(items[k].orig, tr) : items[k].orig;
            if (items[k].node.nodeValue !== formatted) {
              items[k].node.nodeValue = formatted;
            }
            appliedTextMap.set(items[k].node, formatted);
          }
          for (var a = 0; a < attrItems.length; a++) {
            var atr = cache[attrItems[a].core];
            var nextAttr = atr || attrItems[a].orig;
            if (attrItems[a].el.getAttribute(attrItems[a].attr) !== nextAttr) {
              attrItems[a].el.setAttribute(attrItems[a].attr, nextAttr);
            }
          }
        } finally {
          isApplying = false;
        }
      }

      // 1. Instant 0ms pass for cached + offline-pack strings
      paint();

      // 2. Progressive streaming for missing strings (12 per batch, 2 concurrent)
      var missing = Object.keys(missingSet);
      if (missing.length > 0) {
        var changed = false;
        var assembly = {};
        var pieces = [];
        missing.forEach(function (text) {
          var chunks = splitLongQuote(text, 450);
          if (chunks.length > 1) assembly[text] = chunks;
          pieces = pieces.concat(chunks);
        });

        var batches = [];
        for (var i = 0; i < pieces.length; i += 12) {
          batches.push(pieces.slice(i, i + 12));
        }

        for (var b = 0; b < batches.length; b += 2) {
          if (currentLang !== lang || (signal && signal.aborted)) break;
          var slice = batches.slice(b, b + 2);
          await Promise.all(
            slice.map(async function (batch) {
              if (currentLang !== lang || (signal && signal.aborted)) return;
              var translated = await translateBatch(batch, lang, signal);
              if (translated && currentLang === lang) {
                var batchChanged = false;
                for (var j = 0; j < batch.length; j++) {
                  if (translated[j] && translated[j].trim()) {
                    cache[batch[j]] = translated[j].trim();
                    delete failedCooldown[lang + '::' + batch[j]];
                    changed = true;
                    batchChanged = true;
                  } else {
                    failedCooldown[lang + '::' + batch[j]] = Date.now() + FAILED_COOLDOWN_MS;
                  }
                }
                Object.keys(assembly).forEach(function (source) {
                  var chunks = assembly[source];
                  if (cache[source]) return;
                  if (chunks.every(function (chunk) { return cache[chunk] && String(cache[chunk]).trim(); })) {
                    cache[source] = chunks.map(function (chunk) { return String(cache[chunk]).trim(); }).join(' ');
                    changed = true;
                    batchChanged = true;
                  }
                });
                if (batchChanged) paint();
              } else if (!(signal && signal.aborted)) {
                batch.forEach(function (s) {
                  failedCooldown[lang + '::' + s] = Date.now() + FAILED_COOLDOWN_MS;
                });
              }
            })
          );
        }
        if (changed) saveCache(lang);
      }
    } finally {
      isRunning = false;
      if (pendingRescan) {
        pendingRescan = false;
        schedulePass();
      }
    }
  }

  function schedulePass() {
    if (isApplying) return;
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function () {
      debounceTimer = null;
      runPass();
    }, 80);
  }

  function setLang(next) {
    next = (next || '').trim().toLowerCase();
    if (!next || next === currentLang) return;
    if (activeController) {
      try { activeController.abort(); } catch (e) {}
    }
    activeController = new AbortController();
    currentLang = next;
    try {
      localStorage.setItem('drogowskazy_lang', next);
      localStorage.setItem('droga365_sub_lang', next);
      var url = new URL(window.location.href);
      url.searchParams.set('lang', next);
      window.history.replaceState(null, '', url.toString());
    } catch (e) {}
    document.documentElement.lang = currentLang === 'pl' ? 'pl-PL' : currentLang;
    var selectEl = document.getElementById('droga365-standalone-lang');
    if (selectEl && selectEl.value !== next) selectEl.value = next;
    runPass();
  }

  function mountStandaloneSwitcher() {
    // Only show floating language selector when opened directly (not inside parent iframe)
    try {
      if (window.self !== window.top) return;
    } catch (e) {
      return;
    }
    if (document.getElementById('droga365-standalone-lang-wrap')) return;
    var wrap = document.createElement('div');
    wrap.id = 'droga365-standalone-lang-wrap';
    wrap.setAttribute('data-no-translate', 'true');
    wrap.style.cssText =
      'position:fixed;right:12px;bottom:12px;z-index:2147483640;display:flex;align-items:center;gap:6px;' +
      'padding:6px 10px;border-radius:12px;background:rgba(18,25,37,0.9);color:#f3f6fb;' +
      'border:1px solid rgba(251,191,36,0.45);box-shadow:0 8px 24px rgba(0,0,0,0.35);' +
      'font-family:system-ui,-apple-system,sans-serif;font-size:12px;font-weight:600;backdrop-filter:blur(8px);';

    var sel = document.createElement('select');
    sel.id = 'droga365-standalone-lang';
    sel.setAttribute('aria-label', 'Language');
    sel.style.cssText =
      'background:transparent;color:#f3f6fb;border:none;outline:none;cursor:pointer;font-size:12px;font-weight:700;';
    LANGS.forEach(function (l) {
      var opt = document.createElement('option');
      opt.value = l.code;
      opt.textContent = l.flag + ' ' + l.name + ' (' + l.label + ')';
      opt.style.cssText = 'background:#121925;color:#f3f6fb;';
      if (l.code === currentLang) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', function (e) {
      setLang(e.target.value);
    });
    wrap.appendChild(sel);
    document.body.appendChild(wrap);
  }

  function init() {
    currentLang = detectLang();
    activeController = new AbortController();
    document.documentElement.lang = currentLang === 'pl' ? 'pl-PL' : currentLang;
    mountStandaloneSwitcher();
    runPass();

    if (document.body) {
      var observer = new MutationObserver(function (mutations) {
        if (isApplying) return;
        var hasRelevant = mutations.some(function (m) {
          if (!m.addedNodes || m.addedNodes.length === 0) return false;
          var t = m.target && m.target.nodeType === 1 ? m.target : m.target && m.target.parentElement;
          return !shouldSkip(t);
        });
        if (hasRelevant) schedulePass();
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }

    window.addEventListener('message', function (ev) {
      if (ev.data && ev.data.type === 'DROGA365_SET_LANG' && typeof ev.data.lang === 'string') {
        setLang(ev.data.lang);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
