// ── DARK MODE TOGGLE ─────────────────────────────────────
const root        = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');

// Resolve initial theme: saved pref → system pref → light
let savedTheme = null;
try { savedTheme = localStorage.getItem('al-theme'); } catch (e) {}
const systemDark  = window.matchMedia('(prefers-color-scheme: dark)').matches;
const initTheme   = savedTheme || (systemDark ? 'dark' : 'light');

function applyTheme(theme) {
  root.setAttribute('data-theme', theme);
  try { localStorage.setItem('al-theme', theme); } catch (e) {}
  const isDark = theme === 'dark';
  themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  themeToggle.setAttribute('aria-pressed', String(isDark));
}

applyTheme(initTheme);

themeToggle.addEventListener('click', () => {
  const current = root.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

// Sync if system preference changes while page is open
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  let stored = null;
  try { stored = localStorage.getItem('al-theme'); } catch (err) {}
  if (!stored) {
    applyTheme(e.matches ? 'dark' : 'light');
  }
});

// ── MOBILE NAV TOGGLE ───────────────────────────────────
const toggle   = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

toggle?.addEventListener('click', () => {
  const expanded = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!expanded));

  if (!expanded) {
    navLinks.style.display        = 'flex';
    navLinks.style.flexDirection  = 'column';
    navLinks.style.position       = 'absolute';
    navLinks.style.top            = 'var(--nav-h)';
    navLinks.style.left           = '0';
    navLinks.style.right          = '0';
    navLinks.style.background     = 'var(--canvas)';
    navLinks.style.borderBottom   = '1px solid var(--border)';
    navLinks.style.padding        = '12px 24px 20px';
    navLinks.style.gap            = '4px';
    navLinks.style.zIndex         = '99';
  } else {
    navLinks.style.display = 'none';
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') {
    toggle.setAttribute('aria-expanded', 'false');
    navLinks.style.display = 'none';
    toggle.focus();
  }
});

// ── NOTICE BAR HEIGHT → CSS ─────────────────────────────
// Keeps the skip link just under the nav whether or not the bar has scrolled away.
const noticeBar = document.getElementById('notice-bar');
function syncBarHeight() {
  const h = noticeBar ? Math.max(0, Math.round(noticeBar.getBoundingClientRect().bottom)) : 0;
  document.documentElement.style.setProperty('--bar-h', h + 'px');
}
window.addEventListener('scroll', syncBarHeight, { passive: true });
window.addEventListener('resize', syncBarHeight);
syncBarHeight();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncBarHeight);
