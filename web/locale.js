// Shared by the game, the offline privacy page and the old-WebView notice.
// Keep this small bootstrap compatible with pre-Chrome-88 WebViews.
var Language = (function () {
  'use strict';
  var key = 'cleany:language';
  var mode = 'system';
  var saved = true;
  try {
    var value = localStorage.getItem(key);
    if (value === 'en' || value === 'ro') mode = value;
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
      if (family === 'ro' || family === 'en') return family;
    }
    return 'en';
  }

  function refresh() {
    var lang = mode === 'system' ? system() : mode;
    document.documentElement.lang = lang;
    var sections = document.querySelectorAll('[data-language]');
    for (var i = 0; i < sections.length; i++) {
      var section = sections[i];
      section.hidden = section.lang !== lang;
      if (!section.hidden && section.querySelector('h1')) document.title = section.querySelector('h1').textContent;
    }
    if (api.onchange) api.onchange(lang, mode, saved);
  }

  function select(next) {
    if (['en','ro','system'].indexOf(next) < 0) return;
    mode = next;
    try {
      localStorage.setItem(key, mode);
      saved = true;
    } catch (_) { saved = false; }
    refresh();
  }

  var api = {system: system, select: select, refresh: refresh};
  window.addEventListener('languagechange', refresh);
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) refresh();
  });
  refresh();
  return api;
})();
