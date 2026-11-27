// A deal finder: every deal and a page for each, on hash routes. The deals
// are in data.js, so the site needs no network to show them; each deal links
// out to its store. Search and filters run in the browser and re-render the
// grid without a reload, so the list, the filters and the sort all work.
//
//   #/            the list, with search and filters
//   #/deal/<id>   one deal, with its verdict and evidence
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CATEGORIES, STORES, deals } from "./data.js";
import { deal, list, missing, percentOff, saved } from "./views.js";

const app = document.getElementById("app");

const state = { q: "", cat: "", store: "", minoff: "0", sort: "saving", bestonly: false };

export function applyFilters(all, st) {
  const q = st.q.trim().toLowerCase();
  let shown = all.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (st.cat && d.category !== st.cat) return false;
    if (st.store && d.store !== st.store) return false;
    if (percentOff(d) < Number(st.minoff)) return false;
    if (st.bestonly && d.signal !== "best" && d.signal !== "real") return false;
    return true;
  });
  const by = {
    saving: (a, b) => saved(b) - saved(a),
    pct: (a, b) => percentOff(b) - percentOff(a),
    cheap: (a, b) => a.price - b.price,
    az: (a, b) => a.title.localeCompare(b.title),
  };
  shown = [...shown].sort(by[st.sort] ?? by.saving);
  return shown;
}

function bindControls() {
  const q = app.querySelector("#q");
  const cat = app.querySelector("#cat");
  const store = app.querySelector("#store");
  const minoff = app.querySelector("#minoff");
  const sort = app.querySelector("#sort");
  const bestonly = app.querySelector("#bestonly");
  const rerender = () => {
    state.q = q.value;
    state.cat = cat.value;
    state.store = store.value;
    state.minoff = minoff.value;
    state.sort = sort.value;
    state.bestonly = bestonly.checked;
    render();
    const again = app.querySelector("#q");
    if (again) {
      again.focus();
      again.setSelectionRange(again.value.length, again.value.length);
    }
  };
  q.addEventListener("input", rerender);
  cat.addEventListener("change", rerender);
  store.addEventListener("change", rerender);
  minoff.addEventListener("change", rerender);
  sort.addEventListener("change", rerender);
  bestonly.addEventListener("change", rerender);
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Black Friday deal finder`;
    app.innerHTML = found ? deal(found, deals) : missing();
  } else {
    document.title = "Black Friday deal finder — 26 real deals, checked 27 Nov 2026";
    app.innerHTML = list(deals, state, applyFilters(deals, state));
    bindControls();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
