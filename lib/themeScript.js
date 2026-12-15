// Runs in <head> before the page is shown, so dark mode never flashes white on load.
// Uses the saved choice if there is one, otherwise the device's light/dark setting.
// Kept in a plain (non-client) file so app/layout.jsx, a server component, can read the text.

export const THEME_STORAGE_KEY = 'theme'

export const themeScript = `(function () {
  try {
    var saved = localStorage.getItem('${THEME_STORAGE_KEY}');
    var dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (dark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();`
