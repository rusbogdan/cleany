// Shared by the game, the offline privacy page and the old-WebView notice.
// Keep this small bootstrap compatible with pre-Chrome-88 WebViews.
var Language = (function () {
  'use strict';
  var key = 'cleany:language';
  var mode = 'system';
  var saved = true;
  try {
    var value = localStorage.getItem(key);
    if (Object.prototype.hasOwnProperty.call(languageNames, value)) mode = value;
    if (value === null) {
      // Old releases stored the displayed language even on first launch.
      // Preserve that display without guessing whether it was intentional.
      var legacy = JSON.parse(localStorage.getItem('cleany-v1'));
      if (legacy && (legacy.lang === 0 || legacy.lang === 1)) mode = legacy.lang ? 'ro' : 'en';
      localStorage.setItem(key, mode);
    }
  } catch (_) { /* System remains available without storage. */ }

  function system() {
    var tags = window.cleanyAndroidLocales || navigator.languages || [];
    if (!tags.length) tags = [navigator.language || ''];
    for (var i = 0; i < tags.length; i++) {
      var family = tags[i].toLowerCase().split(/[-_]/)[0];
      if (family === 'fil') family = 'tl';
      if (family === 'no') family = 'nb';
      if (family === 'in') family = 'id';
      if (Object.prototype.hasOwnProperty.call(languageNames, family)) return family;
    }
    return 'en';
  }

  function refresh() {
    var lang = mode === 'system' ? system() : mode;
    document.documentElement.lang = lang;
    document.documentElement.dir = /^(ar|fa|ur)$/.test(lang) ? 'rtl' : 'ltr';
    var sections = document.querySelectorAll('[data-language]');
    for (var i = 0; i < sections.length; i++) {
      var section = sections[i];
      section.hidden = section.lang !== lang;
      if (!section.hidden && section.querySelector('h1')) document.title = section.querySelector('h1').textContent;
    }
    if (api.onchange) api.onchange(lang, mode, saved);
  }

  function select(next) {
    if (next !== 'system' && !Object.prototype.hasOwnProperty.call(languageNames, next)) return;
    mode = next;
    try {
      localStorage.setItem(key, mode);
      saved = true;
    } catch (_) { saved = false; }
    refresh();
  }

  // The original bilingual pairs are also used by the artwork and save tests.
  // Never use a translated label as an identifier.
  function text(pair) {
    var lang = document.documentElement.lang;
    if (lang === 'ro') return pair[1];
    if (lang === 'en') return pair[0];
    return translations[lang][pair[0]] || pair[0];
  }

  var api = {text: text, names: languageNames, system: system, select: select, refresh: refresh};
  window.addEventListener('languagechange', refresh);
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) refresh();
  });
  refresh();
  return api;
})();
