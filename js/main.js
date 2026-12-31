// ── LIGHT / DARK THEME ───────────────────────────────────
// The head script in each page applies the saved/system theme before first paint.
// This file wires up the toggle and keeps the button's label in sync.
const root = document.documentElement;
const toggle = document.getElementById('theme-toggle');

function currentTheme() {
  return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function syncToggle() {
  if (!toggle) return;
  const dark = currentTheme() === 'dark';
  toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  toggle.setAttribute('aria-pressed', String(dark));
}

function setTheme(theme, save) {
  root.setAttribute('data-theme', theme);
  if (save) { try { localStorage.setItem('jb-theme', theme); } catch (e) {} }
  syncToggle();
}

syncToggle();

toggle?.addEventListener('click', () => {
  setTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
});

// Follow the system setting only while the visitor hasn't chosen one
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  let saved = null;
  try { saved = localStorage.getItem('jb-theme'); } catch (err) {}
  if (!saved) setTheme(e.matches ? 'dark' : 'light', false);
});
