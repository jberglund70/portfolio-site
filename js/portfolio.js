// ── PORTFOLIO FILTER ─────────────────────────────────────
// Works on the cards already in the page (no JavaScript = all work stays visible).
const chips = document.querySelectorAll('.chip[data-filter]');
const items = document.querySelectorAll('.gallery li[data-cat]');
const count = document.getElementById('result-count');
const names = { web: 'Web & email design', graphic: 'Graphic design', logos: 'Logos', photo: 'Photography' };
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
// Arrows step through the pieces in the current filter and wrap around at the ends.
// Without JavaScript, each card simply links to its image.
const viewer = document.getElementById('viewer');
if (viewer && viewer.showModal) {
  const get = (id) => document.getElementById(id);
  const big = get('viewer-img');
  let links = [];
  let index = 0;

  const show = (i) => {
    index = (i + links.length) % links.length;
    const link = links[index];
    // hide the old image until the new one is ready, so the picture always matches its title
    big.style.visibility = 'hidden';
    big.src = link.href;
    const reveal = () => { if (links[index] === link) big.style.visibility = ''; };
    big.decode().then(reveal, reveal);
    big.alt = link.querySelector('img').alt;
    get('viewer-title').textContent = link.querySelector('.work-title').textContent;
    get('viewer-count').textContent = `${index + 1} of ${links.length}`;
    [index - 1, index + 1].forEach((n) => { new Image().src = links[(n + links.length) % links.length].href; }); // preload neighbors
  };

  document.querySelectorAll('.work-link:not([data-page])').forEach((link) => link.addEventListener('click', (e) => {    if (e.ctrlKey || e.metaKey || e.shiftKey) return; // let "open in new tab" work
    e.preventDefault();
    links = [...document.querySelectorAll('.gallery li:not([hidden]) .work-link:not([data-page])')];    show(links.indexOf(link));
    viewer.showModal();
  }));

  get('viewer-prev').addEventListener('click', () => show(index - 1));
  get('viewer-next').addEventListener('click', () => show(index + 1));
  get('viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
  viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); }); // click outside to close
}
