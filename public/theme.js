// Apply an explicitly stored theme before first paint (system preference is CSS-only).
(function () {
  try {
    var stored = window.localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') {
      document.documentElement.dataset.theme = stored;
    }
  } catch (error) {
    // Storage unavailable: the CSS prefers-color-scheme default applies.
  }
})();
