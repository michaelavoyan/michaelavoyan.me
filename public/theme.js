// Apply an explicitly stored theme before first paint (system preference is CSS-only).
(function () {
  var colors = {light: '#f6f6f2', dark: '#0b1422'};

  function syncThemeColor(mode) {
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i += 1) {
      metas[i].setAttribute('media', 'all');
      metas[i].setAttribute('content', colors[mode]);
    }
  }

  try {
    var stored = window.localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') {
      document.documentElement.dataset.theme = stored;
      syncThemeColor(stored);
    }
  } catch (error) {
    // Storage unavailable: the CSS prefers-color-scheme default applies.
  }
})();
