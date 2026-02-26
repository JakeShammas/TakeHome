// js/main.js
import { usedCars } from "./data.js";

const els = {
  form: document.getElementById("filterForm"),
  minYear: document.getElementById("minYear"),
  maxYear: document.getElementById("maxYear"),
  makeSelect: document.getElementById("makeSelect"),
  maxMileage: document.getElementById("maxMileage"),
  minPrice: document.getElementById("minPrice"),
  maxPrice: document.getElementById("maxPrice"),
  colorSelect: document.getElementById("colorSelect"),
  resetBtn: document.getElementById("resetBtn"),
  grid: document.getElementById("carGrid"),
  msg: document.getElementById("message"),
  resultsCount: document.getElementById("resultsCount"),
  yearNow: document.getElementById("yearNow"),
};

function toNumberOrNull(value) {
  const n = Number(value);
  return Number.isFinite(n) && value !== "" ? n : null;
}

function formatMoney(n) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function uniqueSorted(list) {
  return [...new Set(list)].sort((a, b) => String(a).localeCompare(String(b)));
}

function getSelectedValues(selectEl) {
  return Array.from(selectEl.selectedOptions).map(o => o.value);
}

function setMessage(text, type = "") {
  els.msg.textContent = text;
  els.msg.className = "message" + (type ? ` ${type}` : "");
}

function renderOptions(selectEl, values) {
  selectEl.innerHTML = "";
  for (const v of values) {
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = v;
    selectEl.appendChild(opt);
  }
}

function buildCard(car) {
  const article = document.createElement("article");
  article.className = "card";

  const header = document.createElement("header");
  header.className = "card-header";

  const title = document.createElement("h3");
  title.textContent = `${car.year} ${car.make} ${car.model}`;

  const badge = document.createElement("span");
  badge.className = "badge";
  badge.textContent = formatMoney(car.price);

  header.append(title, badge);

  const body = document.createElement("div");
  body.className = "card-body";

  const dl = document.createElement("dl");
  dl.className = "specs";

  const specs = [
    ["Mileage", `${car.mileage.toLocaleString()} mi`],
    ["Color", car.color],
    ["Fuel / MPG", car.gasMileage],
  ];

  for (const [dtText, ddText] of specs) {
    const dt = document.createElement("dt");
    dt.textContent = dtText;
    const dd = document.createElement("dd");
    dd.textContent = ddText;
    dl.append(dt, dd);
  }

  body.appendChild(dl);

  article.append(header, body);
  return article;
}

function renderCars(list) {
  els.grid.innerHTML = "";
  for (const car of list) {
    els.grid.appendChild(buildCard(car));
  }
  els.resultsCount.textContent = `${list.length} result${list.length === 1 ? "" : "s"}`;
}

function normalizeCar(car) {
  return {
    ...car,
    make: String(car.make).trim(),
    model: String(car.model).trim(),
    color: String(car.color).trim(),
  };
}

const inventory = usedCars.map(normalizeCar);

function applyFilters() {
  const minYear = toNumberOrNull(els.minYear.value);
  const maxYear = toNumberOrNull(els.maxYear.value);
  const maxMileage = toNumberOrNull(els.maxMileage.value);
  const minPrice = toNumberOrNull(els.minPrice.value);
  const maxPrice = toNumberOrNull(els.maxPrice.value);

  const selectedMakes = getSelectedValues(els.makeSelect);
  const selectedColors = getSelectedValues(els.colorSelect);

  // Optional: basic validation (only when both exist)
  if (minYear !== null && maxYear !== null && minYear > maxYear) {
    setMessage("Min year cannot be greater than Max year.", "error");
    return [];
  }
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    setMessage("Min price cannot be greater than Max price.", "error");
    return [];
  }

  const filtered = inventory.filter((car) => {
    if (minYear !== null && car.year < minYear) return false;
    if (maxYear !== null && car.year > maxYear) return false;

    if (selectedMakes.length > 0 && !selectedMakes.includes(car.make)) return false;

    if (maxMileage !== null && car.mileage > maxMileage) return false;

    if (minPrice !== null && car.price < minPrice) return false;
    if (maxPrice !== null && car.price > maxPrice) return false;

    if (selectedColors.length > 0 && !selectedColors.includes(car.color)) return false;

    return true;
  });

  setMessage(""); // clear message if no validation error
  return filtered;
}

function resetForm() {
  els.form.reset();
  // clear multi-select selections explicitly
  Array.from(els.makeSelect.options).forEach(o => (o.selected = false));
  Array.from(els.colorSelect.options).forEach(o => (o.selected = false));

  setMessage("");
  renderCars(inventory);
}

function init() {
  els.yearNow.textContent = new Date().getFullYear();

  const makes = uniqueSorted(inventory.map(c => c.make));
  const colors = uniqueSorted(inventory.map(c => c.color));

  renderOptions(els.makeSelect, makes);
  renderOptions(els.colorSelect, colors);

  renderCars(inventory);

  els.form.addEventListener("submit", (e) => {
    e.preventDefault();
    const results = applyFilters();

    if (results.length === 0) {
      // Only show “no results” if we didn’t stop early for validation
      if (!els.msg.classList.contains("error")) {
        setMessage("No cars match your filters. Try adjusting your selections.", "error");
      }
      renderCars([]);
      return;
    }

    setMessage("");
    renderCars(results);
  });

  els.resetBtn.addEventListener("click", resetForm);
}

document.addEventListener("DOMContentLoaded", init);