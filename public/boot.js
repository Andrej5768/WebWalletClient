// Runs before the page is shown. A browser that was signed in last time skips the static home page in index.html,
// which is there for crawlers and first visits, and gets the outline of the app (#ww-splash) in its own colours and
// with its own sidebar width until the app has started.
try {
  if (localStorage.getItem('ww-returning') === '1') {
    var page = document.documentElement;
    page.classList.add('ww-returning');
    var scheme = localStorage.getItem('ww-color-scheme');
    if (scheme === 'dark' || (scheme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches)) {
      page.classList.add('ww-dark');
    }
    var sidebar = localStorage.getItem('ww-sidebar-collapsed');
    if (sidebar === 'true') page.classList.add('ww-side-collapsed');
    if (sidebar === 'false') page.classList.add('ww-side-expanded');
  }
} catch {
  // Storage can be unavailable (private mode); the static page then shows until the app starts.
}
