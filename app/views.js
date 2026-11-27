// HTML for each page, built from the deal data. Every value is escaped
// before it goes into the page. Prices are formatted with cents only when
// the store price has cents; the signal pill is the verdict, and `why`
// is the evidence behind it.

import { CATEGORIES, SIGNALS, STORES } from "./data.js";

export const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => Math.round((d.was - d.price) * 100) / 100;
export const day = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }) + " UTC";
export const signalOf = (d) => SIGNALS[d.signal] ?? SIGNALS.solid;

export function statsLine(list) {
  const total = list.reduce((s, d) => s + saved(d), 0);
  const best = list.filter((d) => d.signal === "best").length;
  const avg =
    list.length === 0
      ? 0
      : Math.round(list.reduce((s, d) => s + percentOff(d), 0) / list.length);
  return `<p class="stats"><strong>${list.length} deal${list.length === 1 ? "" : "s"}</strong> · ${best} best-ever · avg ${avg}% off · <strong>${usd(total)} saved</strong> if you bought them all</p>`;
}

export function card(d) {
  const s = signalOf(d);
  return `<article class="card signal-${d.signal}">
  <p class="card-top"><span class="pill">${escape(s.short)}</span><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></p>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="price">${usd(d.price)} <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="why">${escape(d.why)}</p>
  <p class="card-links"><a class="btn" href="${escape(d.url)}" rel="noopener">Check at ${escape(d.store)} &rarr;</a> <a href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
</article>`;
}

export function controls(state) {
  const opt = (v, label, cur) =>
    `<option value="${escape(v)}"${v === cur ? " selected" : ""}>${escape(label)}</option>`;
  return `<form class="controls" onsubmit="return false">
  <label>Search <input id="q" type="search" placeholder="AirPods, TV, Dyson&hellip;" value="${escape(state.q)}"></label>
  <label>Category <select id="cat"><option value="">All categories</option>${CATEGORIES.map((c) => opt(c, c, state.cat)).join("")}</select></label>
  <label>Store <select id="store"><option value="">All stores</option>${STORES.map((s) => opt(s, s, state.store)).join("")}</select></label>
  <label>Discount <select id="minoff"><option value="0">Any discount</option>${[20, 30, 40, 50].map((n) => opt(String(n), `${n}% off or more`, state.minoff)).join("")}</select></label>
  <label>Sort <select id="sort">${opt("saving", "Biggest saving first", state.sort)}${opt("pct", "Biggest % off first", state.sort)}${opt("cheap", "Cheapest first", state.sort)}${opt("az", "A to Z", state.sort)}</select></label>
  <label class="check"><input id="bestonly" type="checkbox"${state.bestonly ? " checked" : ""}> Best &amp; real deals only</label>
</form>`;
}

export function list(all, state, shown) {
  return `<p class="kicker">BLACK FRIDAY · FRIDAY 27 NOVEMBER 2026 · CHECKED THIS MORNING</p>
<h1>Black Friday deal finder</h1>
<p class="lede">26 real deals, checked this morning — every one with its store, its sale price, its usual price, when it was checked, and a verdict on whether it is really a deal. No invented prices. If a cut is shallow, the board says so.</p>
${controls(state)}
${statsLine(shown)}
<div class="grid">${shown.length === 0 ? '<p class="empty">No deal matches those filters. Clear the search or lower the discount.</p>' : shown.map(card).join("")}</div>
<section class="how">
<h2>How a deal earns its verdict</h2>
<ul>
<li><strong>Best price ever</strong> — the lowest price any roundup reported for it, or 40% off or more.</li>
<li><strong>Real deal</strong> — a genuine 25–39% cut on a current product.</li>
<li><strong>Solid deal</strong> — a real cut of 15–24%. Buy it if you already wanted it.</li>
<li><strong>Weak — check first</strong> — under 15% off. The board labels these instead of hiding them.</li>
</ul>
<p>Every price was read on 27 November 2026 from a deals roundup or a retailer release, and cross-checked against a second roundup where one reported it. Prices move all day on Black Friday — confirm the price at the store before you pay.</p>
</section>`;
}

export function deal(d, all) {
  const s = signalOf(d);
  const same = all
    .filter((x) => x.category === d.category && x.id !== d.id)
    .slice(0, 4);
  return `<p><a href="#/">&larr; All 26 deals</a></p>
<h1>${escape(d.title)}</h1>
<p class="card-top"><span class="pill">${escape(s.label)}</span><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></p>
<p class="price big">${usd(d.price)} <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
<p class="save">You save ${usd(saved(d))}</p>
<div class="verdict"><h2>Is it really a deal?</h2><p>${escape(d.why)}</p></div>
<dl>
  <dt>Store</dt><dd>${escape(d.store)}</dd>
  <dt>Category</dt><dd>${escape(d.category)}</dd>
  <dt>Sale price</dt><dd>${usd(d.price)}</dd>
  <dt>Usual price</dt><dd>${usd(d.was)}</dd>
  <dt>Discount</dt><dd>${percentOff(d)}% off — ${usd(saved(d))} saved</dd>
  <dt>Checked</dt><dd>${day(d.checked)}</dd>
  <dt>Read in</dt><dd>${escape(d.source)}</dd>
</dl>
<p><a class="btn" href="${escape(d.url)}" rel="noopener">Check it at ${escape(d.store)} &rarr;</a></p>
<p class="warn">Prices move all day on Black Friday. The price on the store page at checkout is the real one — if it has moved, this deal is gone.</p>
${same.length ? `<h2>More ${escape(d.category)}</h2><div class="grid">${same.map(card).join("")}</div>` : ""}`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all 26 deals</a>.</p>`;
}
