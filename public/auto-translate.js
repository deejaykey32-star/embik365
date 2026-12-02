/* Droga365 Universal Auto-Translator for embedded micro-apps (16 languages) */
(function () {
  var params = new URLSearchParams(window.location.search);
  var lang = (params.get('lang') || '').toLowerCase().trim();
  if (!lang || lang === 'pl') return;

  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, CODE: 1, PRE: 1, SVG: 1, TEXTAREA: 1, INPUT: 1, IFRAME: 1, CANVAS: 1 };
  var CACHE_KEY = 'droga365_ext_tr_' + lang;
  var cache = {};
  try { cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') || {}; } catch (e) {}

  var origMap = new WeakMap();
  var applying = false;
  var timer = null;

  function skipEl(el) {
    while (el) {
      if (SKIP[el.tagName]) return true;
      if (el.getAttribute && (el.getAttribute('data-no-translate') === 'true' || el.getAttribute('translate') === 'no')) return true;
      el = el.parentElement;
    }
    return false;
  }

  function isTranslatable(s) {
    var t = s.trim();
    if (t.length < 2) return false;
    if (!/[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ]{2,}/.test(t)) return false;
    if (/^(https?:\/\/|www\.|mailto:)/i.test(t)) return false;
    return true;
  }

  function saveCache() {
    try {
      var keys = Object.keys(cache);
      if (keys.length > 1200) {
        var trimmed = {};
        keys.slice(keys.length - 1200).forEach(function (k) { trimmed[k] = cache[k]; });
        cache = trimmed;
      }
      localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    } catch (e) {}
  }

  async function translateBatch(items) {
    try {
      var res = await fetch('https://widokinaraj.pl/api/translate-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetLang: lang, texts: items })
      });
      if (res.ok) {
        var data = await res.json();
        if (data && data.success && Array.isArray(data.translations)) return data.translations;
      }
    } catch (e) {}
    // Client-side MyMemory fallback
    var out = [];
    for (var i = 0; i < items.length; i++) {
      try {
        var q = items[i].slice(0, 450);
        var r = await fetch('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(q) + '&langpair=pl|' + encodeURIComponent(lang) + '&de=kontakt@widokinaraj.pl');
        var d = r.ok ? await r.json() : null;
        var tr = d && d.responseData && d.responseData.translatedText;
        out.push(tr && !tr.includes('MYMEMORY WARNING') ? tr.trim() : '');
      } catch (e) {
        out.push('');
      }
    }
    return out;
  }

  async function runPass() {
    if (!document.body) return;
    var nodes = [];
    var missingSet = new Set();
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var n = walker.nextNode();
    while (n) {
      if (n.parentElement && !skipEl(n.parentElement)) {
        var orig = origMap.get(n);
        if (orig === undefined) {
          orig = n.nodeValue || '';
          origMap.set(n, orig);
        }
        var core = orig.trim();
        if (isTranslatable(core)) {
          nodes.push({ n: n, orig: orig, core: core });
          if (!cache[core]) missingSet.add(core);
        }
      }
      n = walker.nextNode();
    }

    var missing = Array.from(missingSet);
    for (var i = 0; i < missing.length; i += 20) {
      var chunk = missing.slice(i, i + 20);
      var translated = await translateBatch(chunk);
      if (translated) {
        var changed = false;
        chunk.forEach(function (src, idx) {
          if (translated[idx] && translated[idx].trim()) {
            cache[src] = translated[idx].trim();
            changed = true;
          }
        });
        if (changed) saveCache();
      }
    }

    applying = true;
    try {
      nodes.forEach(function (item) {
        var tr = cache[item.core];
        if (!tr) return;
        var lead = (item.orig.match(/^\s*/) || [''])[0];
        var trail = (item.orig.match(/\s*$/) || [''])[0];
        var nextVal = lead + tr + trail;
        if (item.n.nodeValue !== nextVal) item.n.nodeValue = nextVal;
      });
    } finally {
      applying = false;
    }
  }

  function schedule() {
    if (applying) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { timer = null; runPass(); }, 250);
  }

  document.documentElement.lang = lang;
  var theme = params.get('theme');
  if (theme === 'dark') document.documentElement.classList.add('dark');

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', schedule);
  } else {
    schedule();
  }

  var obs = new MutationObserver(function () { if (!applying) schedule(); });
  obs.observe(document.documentElement, { childList: true, subtree: true });

  window.addEventListener('message', function (ev) {
    if (ev.data && ev.data.type === 'DROGA365_SET_LANG' && typeof ev.data.lang === 'string') {
      var next = ev.data.lang.toLowerCase().trim();
      if (next && next !== lang) {
        lang = next;
        document.documentElement.lang = lang;
        CACHE_KEY = 'droga365_ext_tr_' + lang;
        try { cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') || {}; } catch (e) { cache = {}; }
        if (lang === 'pl') {
          applying = true;
          try {
            var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
            var nd = w.nextNode();
            while (nd) {
              var o = origMap.get(nd);
              if (o !== undefined && nd.nodeValue !== o) nd.nodeValue = o;
              nd = w.nextNode();
            }
          } finally { applying = false; }
        } else {
          runPass();
        }
      }
    }
  });
})();
