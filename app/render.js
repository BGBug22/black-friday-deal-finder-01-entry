// HTML for the deal board: the list rows, the filter bar, and the detail page.
// Every value from the data is escaped before it reaches the page.

import { signalLabel } from "./deals.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const when = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }) + " UTC";

function signalChip(d) {
  return `<span class="signal ${d.signal}">${escape(signalLabel[d.signal])}</span>`;
}

function storeLink(d) {
  return `<a class="store-btn" href="${escape(d.url)}" target="_blank" rel="noopener">Shop at ${escape(d.store)} &rarr;</a>`;
}

export function dealCard(d) {
  return `<article class="card">
  <div class="card-top">
    <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
    ${signalChip(d)}
  </div>
  <p class="meta"><span class="store">${escape(d.store)}</span> &middot; ${escape(d.category)}</p>
  <p class="price-row"><span class="price">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="off">${pctOff(d)}% off</span> <span class="save">save ${usd(saved(d))}</span></p>
  <p class="note">${escape(d.note)}</p>
  <p class="foot"><span>Checked ${when(d.checked)}</span> <span class="src">Source: ${escape(d.source)}</span></p>
  <p class="actions">${storeLink(d)} <a class="detail-btn" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
</article>`;
}

export function filterBar(state, categories, stores) {
  const opt = (list, current, allLabel) =>
    `<option value="">${allLabel}</option>` +
    list
      .map(
        (v) =>
          `<option value="${escape(v)}"${v === current ? " selected" : ""}>${escape(v)}</option>`,
      )
      .join("");
  const minOpt = (v, label) =>
    `<option value="${v}"${state.min === v ? " selected" : ""}>${label}</option>`;
  const sortOpt = (v, label) =>
    `<option value="${v}"${state.sort === v ? " selected" : ""}>${label}</option>`;
  return `<form class="filters" id="filters">
  <label class="search-box">Search <input type="search" id="q" value="${escape(state.q)}" placeholder="Try &ldquo;airpods&rdquo;, &ldquo;tv&rdquo;, &ldquo;dyson&rdquo;&hellip;" autocomplete="off"></label>
  <label>Category <select id="cat">${opt(categories, state.cat, "All categories")}</select></label>
  <label>Store <select id="store">${opt(stores, state.store, "All stores")}</select></label>
  <label>Discount <select id="min">${minOpt(0, "Any discount")}${minOpt(25, "25% off or more")}${minOpt(40, "40% off or more")}${minOpt(50, "50% off or more")}</select></label>
  <label>Sort <select id="sort">${sortOpt("discount", "Biggest discount")}${sortOpt("saving", "Biggest saving")}${sortOpt("price", "Lowest price")}${sortOpt("az", "Name A&ndash;Z")}</select></label>
  <button type="button" id="clear">Clear</button>
</form>`;
}

export function listPage(shown, total, state, categories, stores) {
  const count =
    shown.length === total
      ? `${total} deals`
      : `${shown.length} of ${total} deals`;
  const body =
    shown.length === 0
      ? `<p class="empty">No deal matches those filters. <button type="button" id="clear2">Clear the filters</button></p>`
      : `<div class="grid">${shown.map(dealCard).join("")}</div>`;
  return `<section class="hero">
  <h1>Black Friday, checked deal by deal.</h1>
  <p class="lede">48 real Black Friday and Cyber Monday deals from Amazon, Walmart, Best Buy, Target and more. Every price was read this morning, 27 November 2026, and every card says where it was read and whether the cut is really a bargain.</p>  <p class="hero-stats"><strong>${count}</strong> &middot; <strong>6</strong> stores &middot; <strong>17</strong> categories &middot; prices checked <strong>27 Nov 2026</strong></p>
</section>
${filterBar(state, categories, stores)}
<p class="count" id="count">${count}</p>
${body}`;
}

export function detailPage(d, others) {
  const compare =
    others.length === 0
      ? ""
      : `<section class="compare"><h2>Same product, another store</h2>
  <ul>${others
    .map(
      (o) =>
        `<li><strong>${escape(o.store)}</strong>: ${usd(o.price)} <s>${usd(o.was)}</s> (${pctOff(o)}% off) &mdash; <a href="${escape(o.url)}" target="_blank" rel="noopener">shop at ${escape(o.store)}</a></li>`,
    )
    .join("")}</ul></section>`;
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <p class="meta"><span class="store">${escape(d.store)}</span> &middot; ${escape(d.category)}</p>
  <h1>${escape(d.title)}</h1>
  <p>${signalChip(d)}</p>
  <p class="big-price"><span class="price">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="off">${pctOff(d)}% off</span></p>
  <p class="save-line">You save ${usd(saved(d))} off the usual price.</p>
  <p class="note big-note">${escape(d.note)}</p>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${pctOff(d)}% off (save ${usd(saved(d))})</dd>
    <dt>Price checked</dt><dd>${when(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p class="actions">${storeLink(d)}</p>
  <p class="warn">Prices move fast on Black Friday. The price above is what the store or roundup showed when it was checked &mdash; confirm it at checkout before you buy.</p>
</article>
${compare}`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all 48 deals</a>.</p>`;
}
