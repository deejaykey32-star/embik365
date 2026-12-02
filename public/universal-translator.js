/**
 * Droga365 / Widoki na Raj — Universal Cross-App Auto-Translator
 * Drop-in script for all embedded ecosystem sub-apps (Peligrim365, Msza, Piekło-Niebo,
 * Histada, Biblia365 Plan, Alex Player).
 * Uses Cloudflare Workers AI (@cf/meta/m2m100-1.2b) via https://widokinaraj.pl/api/translate-batch.
 */
(function () {
  var API_URL = 'https://widokinaraj.pl/api/translate-batch';
  var CACHE_PREFIX = 'droga365_sub_tr_v1_';
  var SKIP_TAGS = {
    SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, CODE: 1, PRE: 1,
    SVG: 1, TEXTAREA: 1, INPUT: 1, IFRAME: 1, CANVAS: 1, AUDIO: 1, VIDEO: 1
  };
  var originalTextMap = new WeakMap();
  var memoryCache = {};
  var currentLang = 'pl';
  var isApplying = false;
  var debounceTimer = null;

  function detectLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var urlLang = (params.get('lang') || '').trim().toLowerCase();
      if (urlLang) {
        try { localStorage.setItem('droga365_sub_lang', urlLang); } catch (e) {}
        return urlLang;
      }
      var saved = localStorage.getItem('droga365_sub_lang');
      if (saved) return saved.trim().toLowerCase();
    } catch (e) {}
    return 'pl';
  }

  var packLoaded = {};

  function ensurePack(lang) {
    if (!lang || lang === 'pl' || packLoaded[lang]) return Promise.resolve();
    packLoaded[lang] = true;
    return fetch('/i18n/dom/' + encodeURIComponent(lang) + '.json')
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
    if (/^(WnR365|RHZ365|noweRHZ|Biblia365|Droga365|eMBiK365?|Peligrim365|WW Trinity|APK|AAB|IPA|PWA|PDF|QR|AI|CMYK|RGBA|HD|3D|24\/7)$/i.test(t)) return false;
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
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var node = walker.nextNode();
      while (node) {
        var orig = originalTextMap.get(node);
        if (orig !== undefined && node.nodeValue !== orig) node.nodeValue = orig;
        node = walker.nextNode();
      }
    } finally {
      isApplying = false;
    }
  }

  async function translateBatch(texts, lang) {
    try {
      var res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetLang: lang, texts: texts })
      });
      if (!res.ok) return null;
      var data = await res.json();
      if (data && data.success && Array.isArray(data.translations) && data.translations.length === texts.length) {
        return data.translations;
      }
    } catch (e) {}
    return null;
  }

  async function runPass() {
    var lang = currentLang;
    if (!document.body) return;
    if (lang && lang !== 'pl') await ensurePack(lang);
    if (!lang || lang === 'pl') {
      restoreOriginal();
      return;
    }

    var cache = getCache(lang);
    var items = [];
    var missingSet = {};
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var node = walker.nextNode();
    while (node) {
      var parent = node.parentElement;
      if (parent && !shouldSkip(parent)) {
        var orig = originalTextMap.get(node);
        var val = node.nodeValue || '';
        if (orig === undefined) {
          orig = val;
          originalTextMap.set(node, orig);
        } else {
          var cachedVal = cache[orig.trim()];
          var expected = cachedVal ? preserveSpace(orig, cachedVal) : orig;
          if (val !== expected && val !== orig) {
            orig = val;
            originalTextMap.set(node, orig);
          }
        }
        var core = orig.trim();
        if (isTranslatable(core)) {
          items.push({ node: node, orig: orig, core: core });
          if (!cache[core]) missingSet[core] = true;
        }
      }
      node = walker.nextNode();
    }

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
      for (var i = 0; i < pieces.length; i += 25) {
        if (currentLang !== lang) return;
        var batch = pieces.slice(i, i + 25);
        var translated = await translateBatch(batch, lang);
        if (translated) {
          for (var j = 0; j < batch.length; j++) {
            if (translated[j] && translated[j].trim()) {
              cache[batch[j]] = translated[j].trim();
              changed = true;
            }
          }
        }
      }
      Object.keys(assembly).forEach(function (source) {
        var chunks = assembly[source];
        if (cache[source]) return;
        if (chunks.every(function (chunk) { return cache[chunk] && String(cache[chunk]).trim(); })) {
          cache[source] = chunks.map(function (chunk) { return String(cache[chunk]).trim(); }).join(' ');
          changed = true;
        }
      });
      if (changed) saveCache(lang);
    }

    if (currentLang !== lang) return;
    isApplying = true;
    try {
      for (var k = 0; k < items.length; k++) {
        var tr = cache[items[k].core];
        if (!tr) continue;
        var formatted = preserveSpace(items[k].orig, tr);
        if (items[k].node.nodeValue !== formatted) {
          items[k].node.nodeValue = formatted;
        }
      }
    } finally {
      isApplying = false;
    }
  }

  function schedulePass() {
    if (isApplying) return;
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function () {
      debounceTimer = null;
      runPass();
    }, 220);
  }

  function init() {
    currentLang = detectLang();
    document.documentElement.lang = currentLang === 'pl' ? 'pl-PL' : currentLang;
    runPass();

    if (document.body) {
      var observer = new MutationObserver(function () {
        if (!isApplying) schedulePass();
      });
      observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    }

    window.addEventListener('message', function (ev) {
      if (ev.data && ev.data.type === 'DROGA365_SET_LANG' && typeof ev.data.lang === 'string') {
        var next = ev.data.lang.trim().toLowerCase();
        if (next && next !== currentLang) {
          currentLang = next;
          try { localStorage.setItem('droga365_sub_lang', next); } catch (e) {}
          document.documentElement.lang = currentLang === 'pl' ? 'pl-PL' : currentLang;
          runPass();
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
