// ── PORTFOLIO FILTER ─────────────────────────────────────
// Works on the cards already in the page (no JavaScript = all work stays visible).
const chips = document.querySelectorAll('.chip[data-filter]');
const items = document.querySelectorAll('.gallery li[data-cat]');
const count = document.getElementById('result-count');
const names = { web: 'Web & app design', print: 'Print & packaging', logos: 'Logos', email: 'Email design', photo: 'Photography' };

function applyFilter(cat, announce) {
  let shown = 0;
  items.forEach((li) => {
    const match = cat === 'all' || li.dataset.cat === cat;
    li.hidden = !match;
    if (match) shown++;
  });
  chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === cat)));
  if (count) {
    count.textContent = cat === 'all'
      ? `Showing all ${shown} pieces`
      : `Showing ${shown} ${shown === 1 ? 'piece' : 'pieces'} in ${names[cat] || cat}`;
  }
  // keep the URL shareable without adding history entries
  if (announce) {
    const url = new URL(window.location);
    if (cat === 'all') url.searchParams.delete('cat'); else url.searchParams.set('cat', cat);
    history.replaceState(null, '', url);
  }
}

chips.forEach((c) => c.addEventListener('click', () => applyFilter(c.dataset.filter, true)));

const wanted = new URLSearchParams(window.location.search).get('cat');
applyFilter(wanted && names[wanted] ? wanted : 'all', false);
