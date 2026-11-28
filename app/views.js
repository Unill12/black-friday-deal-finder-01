// HTML for each page, built from the deal data. Every value is escaped before
// it goes into the page. Deal cards carry the verdict badge, the prices, the
// check time and the source, so a screenshot alone shows a working finder.

import { CHECKED_LABEL, comparisons } from './data.js';

export const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => d.was - d.price;
export const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

export const VERDICTS = {
  'new-low': { label: 'NEW LOW', hint: 'Lowest price tracked' },
  strong: { label: 'STRONG DEAL', hint: 'A real cut, well under the usual price' },
  routine: { label: 'ROUTINE SALE', hint: 'A small or everyday cut' },
  inflated: { label: 'INFLATED', hint: 'Headline discount overstates the real saving' },
};

export function verdictBadge(d) {
  const v = VERDICTS[d.verdict];
  return `<span class="verdict verdict-${d.verdict}" title="${escape(v.hint)}">${v.label}</span>`;
}

export function card(d) {
  return `<article class="card card-${d.verdict}">
  <div class="card-top">${verdictBadge(d)}<span class="off">${percentOff(d)}% OFF</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta"><span class="store">${escape(d.store)}</span> · <span class="cat">${escape(d.category)}</span></p>
  <p class="price"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="save">save ${usd(saved(d))}</span></p>
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="checked">Checked ${CHECKED_LABEL} · Source: ${escape(d.source)}</p>
  <p class="actions"><a class="buy" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} ↗</a>
  <a class="detail" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
</article>`;
}

export function compareTable() {
  return `<section class="compare" aria-label="Same product, compared across stores">
<h2>Same product, compared across stores</h2>
<p class="sub">The same item checked at two or more stores, so you can see who is actually cheapest.</p>
${comparisons
  .map(
    (c) => `<div class="compare-block"><h3>${escape(c.product)}</h3>
<table><thead><tr><th>Store</th><th>Price</th><th></th></tr></thead><tbody>
${c.rows.map((r) => `<tr class="${r.best ? 'best' : ''}"><td>${escape(r.store)}</td><td>${usd(r.price)}</td><td>${r.best ? '★ cheapest' : ''}</td></tr>`).join('')}
</tbody></table><p class="note">${escape(c.note)}</p></div>`,
  )
  .join('')}
</section>`;
}

export function topPicks(deals) {
  const picks = deals.filter((d) => d.verdict === 'new-low');
  return `<section class="top" aria-label="Best deals on the board">
<h2>Best on the board — new lows</h2>
<p class="sub">The lowest prices any source has tracked for these products. Everything below was checked ${CHECKED_LABEL}.</p>
<div class="top-grid">${picks.map(card).join('')}</div>
</section>`;
}

export function toolbar(categories, stores, state) {
  return `<div class="toolbar" role="search">
  <label class="search">Search deals <input id="q" type="search" placeholder="Try “AirPods”, “OLED”, “Dyson”…" value="${escape(state.q)}"></label>
  <label>Category <select id="cat"><option value="">All categories</option>${categories.map((c) => `<option ${state.cat === c ? 'selected' : ''}>${escape(c)}</option>`).join('')}</select></label>
  <label>Store <select id="store"><option value="">All stores</option>${stores.map((s) => `<option ${state.store === s ? 'selected' : ''}>${escape(s)}</option>`).join('')}</select></label>
  <label>Min. discount <select id="mindisc">${['', '20', '30', '40', '50'].map((v) => `<option value="${v}" ${state.mindisc === v ? 'selected' : ''}>${v === '' ? 'Any discount' : v + '% off or more'}</option>`).join('')}</select></label>
  <label>Sort <select id="sort">
    <option value="verdict" ${state.sort === 'verdict' ? 'selected' : ''}>Best verdict first</option>
    <option value="discount" ${state.sort === 'discount' ? 'selected' : ''}>Biggest % off</option>
    <option value="saving" ${state.sort === 'saving' ? 'selected' : ''}>Biggest $ saving</option>
    <option value="price-asc" ${state.sort === 'price-asc' ? 'selected' : ''}>Lowest price</option>
    <option value="price-desc" ${state.sort === 'price-desc' ? 'selected' : ''}>Highest price</option>
  </select></label>
  <div class="verdict-filter" role="group" aria-label="Filter by verdict">
    ${['', 'new-low', 'strong', 'routine', 'inflated'].map((v) => `<button type="button" class="chip ${state.verdict === v ? 'on' : ''}" data-verdict="${v}">${v === '' ? 'All verdicts' : VERDICTS[v].label}</button>`).join('')}
  </div>
</div>`;
}

export function list(deals, categories, stores, state, shown, total) {
  return `${topPicks(deals)}
${toolbar(categories, stores, state)}
<p class="count"><strong>${shown.length}</strong> of ${total} deals shown · ${deals.filter((d) => d.verdict === 'new-low').length} new lows · ${deals.filter((d) => d.verdict === 'strong').length} strong deals · ${deals.filter((d) => d.verdict === 'routine').length} routine · ${deals.filter((d) => d.verdict === 'inflated').length} inflated</p>
<div class="grid">${shown.map(card).join('') || '<p class="empty">No deal matches those filters. Clear the search or pick a lower discount.</p>'}</div>
${compareTable()}`;
}

export function deal(d, compareFor) {
  const v = VERDICTS[d.verdict];
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail-card card-${d.verdict}">
  <div class="card-top">${verdictBadge(d)}<span class="off">${percentOff(d)}% OFF</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="meta"><span class="store">${escape(d.store)}</span> · <span class="cat">${escape(d.category)}</span></p>
  <p class="price big"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="save">you save ${usd(saved(d))}</span></p>
  <h2>Is it really a deal?</h2>
  <p class="verdict-line"><strong>${v.label}.</strong> ${escape(v.hint)}.</p>
  <p class="evidence">${escape(d.evidence)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off, ${usd(saved(d))} saved</dd>
    <dt>Checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
    <dt>Condition</dt><dd>${escape(d.note)}</dd>
  </dl>
  <p class="actions"><a class="buy" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} ↗</a></p>
  ${compareFor ? `<h2>Same product elsewhere</h2>${compareTableFor(compareFor)}` : ''}
</article>`;
}

export function compareTableFor(c) {
  return `<div class="compare-block"><h3>${escape(c.product)}</h3>
<table><thead><tr><th>Store</th><th>Price</th><th></th></tr></thead><tbody>
${c.rows.map((r) => `<tr class="${r.best ? 'best' : ''}"><td>${escape(r.store)}</td><td>${usd(r.price)}</td><td>${r.best ? '★ cheapest' : ''}</td></tr>`).join('')}
</tbody></table><p class="note">${escape(c.note)}</p></div>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
