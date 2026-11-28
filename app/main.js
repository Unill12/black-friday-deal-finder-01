// The deal finder: hash routes, live search and filters, sorting.
// The deals live in data.js, so the site needs no network to show them;
// each deal links out to its store.
//
//   #/            the board, with search, filters and sorting
//   #/deal/<id>   one deal, with its verdict, evidence and cross-store prices
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CHECKED_LABEL, comparisons, deals } from './data.js';
import { card, deal, list, missing } from './views.js';

const app = document.getElementById('app');
const categories = [...new Set(deals.map((d) => d.category))];
const stores = [...new Set(deals.map((d) => d.store))];

const state = { q: '', cat: '', store: '', mindisc: '', sort: 'verdict', verdict: '' };

const VERDICT_RANK = { 'new-low': 0, strong: 1, routine: 2, inflated: 3 };
const pct = (d) => 1 - d.price / d.was;
const countsLine = (n) =>
  `<strong>${n}</strong> of ${deals.length} deals shown · ${deals.filter((d) => d.verdict === 'new-low').length} new lows · ${deals.filter((d) => d.verdict === 'strong').length} strong deals · ${deals.filter((d) => d.verdict === 'routine').length} routine · ${deals.filter((d) => d.verdict === 'inflated').length} inflated`;

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  const shown = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (state.verdict && d.verdict !== state.verdict) return false;
    if (state.mindisc && pct(d) * 100 < Number(state.mindisc)) return false;
    return true;
  });
  const by = {
    verdict: (a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || pct(b) - pct(a),
    discount: (a, b) => pct(b) - pct(a),
    saving: (a, b) => b.was - b.price - (a.was - a.price),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
  };
  return [...shown].sort(by[state.sort]);
}

function renderList() {
  window.__shotReady = false;
  const shown = applyFilters();
  document.title = 'Friday Radar — Black Friday & Cyber Monday deals, checked';
  app.innerHTML = list(deals, categories, stores, state, shown, deals.length);
  const q = document.getElementById('q');
  const rerender = () => {
    state.q = q.value;
    state.cat = document.getElementById('cat').value;
    state.store = document.getElementById('store').value;
    state.mindisc = document.getElementById('mindisc').value;
    state.sort = document.getElementById('sort').value;
    const next = applyFilters();
    const count = app.querySelector('.count');
    const grid = app.querySelector('.grid');
    if (count) count.innerHTML = countsLine(next.length);
    if (grid) {
      grid.innerHTML = next.map(card).join('') || '<p class="empty">No deal matches those filters. Clear the search or pick a lower discount.</p>';
    }
  };
  q.addEventListener('input', rerender);
  for (const id of ['cat', 'store', 'mindisc', 'sort']) {
    document.getElementById(id).addEventListener('change', rerender);
  }
  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.verdict = chip.dataset.verdict;
      document.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c.dataset.verdict === state.verdict));
      rerender();
    });
  });
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Friday Radar`;
    if (!found) {
      app.innerHTML = missing();
    } else {
      const compareFor = comparisons.find((c) => c.product === found.title);
      app.innerHTML = deal(found, compareFor);
    }
    window.scrollTo(0, 0);
    window.__shotReady = true;
    return;
  }
  renderList();
}

window.addEventListener('hashchange', render);
document.querySelectorAll('[data-nav-verdict]').forEach((link) => {
  link.addEventListener('click', () => {
    state.verdict = link.dataset.navVerdict;
    if (!location.hash.startsWith('#/deal')) renderList();
  });
});
document.getElementById('checked-line').textContent = `All ${deals.length} prices checked ${CHECKED_LABEL}. Prices change fast — verify at the store before you buy.`;
render();
