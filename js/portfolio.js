// ── PORTFOLIO FILTER ─────────────────────────────────────
// Works on the cards already in the page (no JavaScript = all work stays visible).
const chips = document.querySelectorAll('.chip[data-filter]');
const items = document.querySelectorAll('.gallery li[data-cat]');
const count = document.getElementById('result-count');
const names = { web: 'Web & email design', graphic: 'Graphic design', logos: 'Logos' };
const aliases = { email: 'web', print: 'graphic' }; // older ?cat= links still work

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

const param = new URLSearchParams(window.location.search).get('cat');
const wanted = aliases[param] || param;
applyFilter(wanted && names[wanted] ? wanted : 'all', false);

// ── ENLARGED VIEW ────────────────────────────────────────
// Without JavaScript, each card simply links to its image.
const viewer = document.getElementById('viewer');
if (viewer && viewer.showModal) {
  const big = document.getElementById('viewer-img');
  const title = document.getElementById('viewer-title');
  document.querySelectorAll('.work-link').forEach((link) => link.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return; // let "open in new tab" work
    e.preventDefault();
    big.src = link.href;
    big.alt = link.querySelector('img').alt;
    title.textContent = link.querySelector('.work-title').textContent;
    viewer.showModal();
  }));
  viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
}
