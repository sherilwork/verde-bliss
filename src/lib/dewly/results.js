// Before / after: one pair of photos per product, a line you drag (or arrow-key) across.
const $ = (s) => document.querySelector(s);

export function bootResults({ products: PRODUCTS, results: RES, base: BASE }) {
fitFooter();
if (!$("#compare")) return;
const fig = $("#compare"), range = $("#resRange"), tabs = $("#resTabs");
const setCut = (v) => fig.style.setProperty("--cut", `${v}%`);
range.addEventListener("input", () => setCut(range.value));

function load(el, src, name) {
  const img = el.querySelector("img"), miss = el.querySelector(".miss");
  el.classList.remove("empty"); miss.textContent = "";
  img.onerror = () => { el.classList.add("empty"); miss.textContent = name; };
  img.src = src;
}
function show(i) {
  const p = PRODUCTS[i], r = RES[p.id];
  [...tabs.children].forEach((b, k) => b.setAttribute("aria-selected", String(k === i)));
  load($("#resBefore"), `${BASE}img/results/${p.id}-before.jpg`, "Day 1 photo");
  load($("#resAfter"), `${BASE}img/results/${p.id}-after.jpg`, "Week 6 photo");
  $("#resStatK").textContent = r.k; $("#resStatV").textContent = r.v; $("#resCap").textContent = r.cap;
  fig.style.setProperty("--c", p.board);
  // a short sweep so the change reads, then back to the middle
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    fig.classList.add("sweep"); setCut(78);
    setTimeout(() => { setCut(50); range.value = 50; }, 380);
    setTimeout(() => fig.classList.remove("sweep"), 1200);
  }
}
tabs.replaceChildren();
PRODUCTS.forEach((p, i) => {
  const b = document.createElement("button");
  b.type = "button"; b.role = "tab"; b.textContent = p.name;
  b.addEventListener("click", () => show(i)); tabs.appendChild(b);
});
show(0);

}

// the footer wordmark fills the width exactly
function fitFooter() {
const mark = document.getElementById("footMark");
if (!mark) return;
function fitMark() {
  mark.style.fontSize = "200px";
  const w = mark.scrollWidth, room = mark.parentElement.clientWidth;
  mark.style.fontSize = (200 * room / w * 0.985) + "px";
}
document.fonts.ready.then(fitMark); addEventListener("resize", fitMark);
setTimeout(fitMark, 1500);
}
