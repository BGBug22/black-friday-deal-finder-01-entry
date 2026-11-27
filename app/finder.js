// The finder itself: routes, search, filters and sorting. The list lives at #/
// and each deal has its own page at #/deal/<id>. Filters can also ride in the
// address, so #/?q=airpods&store=Amazon opens the list already filtered.
//
//   #/                                  the full board
//   #/?q=tv&cat=TVs&store=Best+Buy     a filtered board
//   #/deal/airpods-pro-3                one deal
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, categories, stores } from "./deals.js";
import { listPage, detailPage, missingPage } from "./render.js";

const app = document.getElementById("app");
const pctOff = (d) => 1 - d.price / d.was;

function readState() {
  const raw = location.hash.replace(/^#\/?/, "");
  const params = new URLSearchParams(raw.startsWith("?") ? raw.slice(1) : "");
  const min = Number(params.get("min") || 0);
  return {
    q: params.get("q") || "",
    cat: params.get("cat") || "",
    store: params.get("store") || "",
    min: Number.isFinite(min) ? min : 0,
    sort: params.get("sort") || "discount",
  };
}

function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  const kept = deals.filter((d) => {
    if (q && `${d.title} ${d.store} ${d.category} ${d.note}`.toLowerCase().indexOf(q) === -1) return false;
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (state.min && pctOff(d) * 100 < state.min) return false;
    return true;
  });
  const by = {
    discount: (a, b) => pctOff(b) - pctOff(a),
    saving: (a, b) => b.was - b.price - (a.was - a.price),
    price: (a, b) => a.price - b.price,
    az: (a, b) => a.title.localeCompare(b.title),
  };
  return kept.sort(by[state.sort] || by.discount);
}

function writeHash(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.cat) params.set("cat", state.cat);
  if (state.store) params.set("store", state.store);
  if (state.min) params.set("min", String(state.min));
  if (state.sort !== "discount") params.set("sort", state.sort);
  const tail = params.toString();
  history.replaceState(null, "", "#/" + (tail ? "?" + tail : ""));
}

function bindControls(state) {
  const form = document.getElementById("filters");
  if (!form) return;
  const refresh = () => {
    state.q = document.getElementById("q").value;
    state.cat = document.getElementById("cat").value;
    state.store = document.getElementById("store").value;
    state.min = Number(document.getElementById("min").value);
    state.sort = document.getElementById("sort").value;
    writeHash(state);
    renderList(state);
  };
  form.addEventListener("submit", (e) => e.preventDefault());
  ["q", "cat", "store", "min", "sort"].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener(id === "q" ? "input" : "change", refresh);
  });
  const clear = () => {
    state.q = "";
    state.cat = "";
    state.store = "";
    state.min = 0;
    state.sort = "discount";
    writeHash(state);
    renderList(state);
  };
  document.getElementById("clear").addEventListener("click", clear);
  const clear2 = document.getElementById("clear2");
  if (clear2) clear2.addEventListener("click", clear);
}

function renderList(state) {
  const shown = applyFilters(state);
  document.title = "Ember Deals — Black Friday deal finder";
  app.innerHTML = listPage(shown, deals.length, state, categories, stores);
  bindControls(state);
  const count = document.getElementById("count");
  if (count) count.textContent = `${shown.length} of ${deals.length} deals`;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Ember Deals`;
    if (found) {
      const others = deals.filter((d) => d.group && d.group === found.group && d.id !== found.id);
      app.innerHTML = detailPage(found, others);
    } else {
      app.innerHTML = missingPage();
    }
  } else {
    renderList(readState());
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
