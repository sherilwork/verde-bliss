/**
 * Dewly — all the motion: the carousel of cartons (the centred one opens and its
 * ingredient rises out), the box that turns over, the shelf, the pick-three set,
 * the before/after slider. bootDewly({ products, results, base, font }) starts it
 * once the page is in the browser; it binds to the markup already on the page.
 */
import * as THREE from "three";
import { CW, CH, CD, drawFront, drawBack, drawSide, drawTop, drawInside, nameSize, setFace } from "./print.js";
import { bootResults } from "./results.js";


const $ = (s) => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const TAU = Math.PI * 2;


export async function bootDewly(opts) {
if (window.__dewly) return window.__dewly;
window.__dewly = {};
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const PRODUCTS = opts.products, BASE = opts.base || "/";
const src = (p) => (p.startsWith("/") ? p : BASE + p); // a file in public/, or an absolute path
const NP = PRODUCTS.length, COPIES = 2, N = NP * COPIES;
// the carton print uses the page's own font, so wait for it
const FACE = opts.font || "system-ui, sans-serif";
setFace(FACE);
await Promise.allSettled([400, 500, 600].map((w) => document.fonts.load(`${w} 60px ${FACE}`)));

/* ---------- the ingredient pictures (a missing one falls back to a plain mark) ---------- */
const loadImg = (src) => new Promise((res) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
const PICS = await Promise.all(PRODUCTS.map((p) => loadImg(src(p.img))));
// the front-face packaging artwork, when a product has one
const ART = await Promise.all(PRODUCTS.map((p) => (p.art ? loadImg(src(p.art)) : Promise.resolve(null))));

/* ---------- renderer: one fixed canvas for the whole page ---------- */
const canvas = $("#gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.NeutralToneMapping ?? THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
const CAM_Z = 70, FOV = 24;
const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 400);
camera.position.set(0, 0, CAM_Z);
const VIS_H = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAM_Z;
let visW = VIS_H;

/* ---------- studio light: a bright room of soft boxes, back wall in the page colour ---------- */
const envScene = new THREE.Scene();
envScene.add(new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), new THREE.MeshBasicMaterial({ color: 0x9a9a9a, side: THREE.BackSide })));
const wallMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
const wall = new THREE.Mesh(new THREE.PlaneGeometry(160, 100), wallMat); wall.position.set(0, 0, -50); envScene.add(wall);
const softbox = (w, h, pos, k) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(k), side: THREE.DoubleSide }));
  m.position.set(...pos); m.lookAt(0, 0, 0); envScene.add(m);
};
softbox(30, 40, [-34, 14, 30], 3.2);   // big key, front left
softbox(10, 40, [36, 4, 10], 1.8);     // strip, right: lights the right-hand sides
softbox(50, 18, [0, 40, 6], 2.2);      // top
softbox(40, 14, [0, -34, 20], 0.9);    // floor bounce
const pmrem = new THREE.PMREMGenerator(renderer);
let envRT = null;
function relight(hex) {
  wallMat.color.set(hex).multiplyScalar(1.1);
  const next = pmrem.fromScene(envScene, 0.04);
  scene.environment = next.texture; envRT?.dispose(); envRT = next;
}
const key = new THREE.DirectionalLight(0xffffff, 0.9); key.position.set(-20, 26, 30); scene.add(key);

/* ---------- cartons ---------- */
const maxAniso = renderer.capabilities.getMaxAnisotropy();
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; return t; };
const boardMat = (map) => new THREE.MeshPhysicalMaterial({ map, roughness: 0.48, metalness: 0, clearcoat: 0.45, clearcoatRoughness: 0.32, sheen: 0.2, sheenRoughness: 0.8 });
nameSize(PRODUCTS);
// BoxGeometry faces: +x (right side), -x (left side), +y (top), -y (bottom), +z (front), -z (back)
const MATS = PRODUCTS.map((p, i) => {
  const top = boardMat(tex(drawTop(p)));
  return [boardMat(tex(drawSide(p, false))), boardMat(tex(drawSide(p, true))), top, top, boardMat(tex(drawFront(p, PICS[i], ART[i]))), boardMat(tex(drawBack(p)))];
});
const BOX = new THREE.BoxGeometry(CW, CH, CD);
// the carousel cartons can open: the top face is left off, an inner box gives the walls, and a hinged flap closes it
const HIDE = new THREE.MeshBasicMaterial({ visible: false });
const OPEN = PRODUCTS.map((p, i) => {
  const m = MATS[i], inT = tex(drawInside(p));
  const inside = boardMat(inT); inside.side = THREE.BackSide; const insideUp = boardMat(inT);
  return { body: [m[0], m[1], HIDE, m[3], m[4], m[5]], inner: [inside, inside, HIDE, inside, inside, inside], flap: [m[2], m[2], m[2], insideUp, m[2], m[2]],
    pic: PICS[i] ? (() => { const c = document.createElement("canvas"); c.width = c.height = 512; c.getContext("2d").drawImage(PICS[i], 0, 0, 512, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() : null };
});
const INNER = new THREE.BoxGeometry(CW - 0.08, CH - 0.04, CD - 0.08), FLAP = new THREE.BoxGeometry(CW, 0.05, CD), PIC_G = new THREE.PlaneGeometry(1, 1);
function makeOpenable(c) {
  c.inner = new THREE.Mesh(INNER, OPEN[c.pi].inner); c.inner.position.y = 0.02;
  c.hinge = new THREE.Group(); c.hinge.position.set(0, CH / 2, -CD / 2);
  c.flap = new THREE.Mesh(FLAP, OPEN[c.pi].flap); c.flap.position.set(0, 0.025, CD / 2); c.hinge.add(c.flap);
  c.pic = new THREE.Mesh(PIC_G, new THREE.MeshBasicMaterial({ map: OPEN[c.pi].pic, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 }));
  c.pic.visible = false;
  c.box.material = OPEN[c.pi].body; c.lift.add(c.inner, c.hinge, c.pic);
  c.flap.userData.j = c.inner.userData.j = c.j;
  c.open = 0; c.rise = 0;
}
// the lid opens and the product rises out: shared by the hero carousel and the shelf
function openCarton(c, dt, want, t) {
  if (want) { c.open = Math.min(1, c.open + dt / 0.75); if (c.open > 0.45) c.rise = Math.min(1, c.rise + dt / 1.1); }
  else { c.rise = Math.max(0, c.rise - dt / 0.35); if (c.rise < 0.3) c.open = Math.max(0, c.open - dt / 0.45); }
  if (REDUCED) { c.open = want ? 1 : 0; c.rise = want ? 1 : 0; }
  const o = ease(c.open), r = 1 - Math.pow(1 - c.rise, 3);
  c.hinge.rotation.x = -o * 2.85;
  c.pic.visible = c.rise > 0.001;
  if (c.pic.visible) {
    c.pic.position.set(Math.sin(t * 0.7) * 0.25 * r, CH / 2 + mix(-3.4, 2.2, r) + Math.sin(t * 1.3) * 0.22 * r, 0.1);
    c.pic.scale.setScalar(mix(2.8, 5.8, r));
    c.pic.rotation.set(-o * 0.2, -c.lift.rotation.y, Math.sin(t * 0.6 + c.pi) * 0.06 * r);
    c.pic.material.opacity = clamp(c.rise * 4);
  }
  return o;
}
const shadowTex = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(0,0,0,0.55)"); g.addColorStop(0.45, "rgba(0,0,0,0.22)"); g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
})();
const SH_G = new THREE.PlaneGeometry(CW * 1.9, CD * 1.5);
// a carton: pivot (where it stands) > lift (its own bob and turn) > box; plus a soft shadow under it
function makeCarton(pi, parent = scene) {
  const pivot = new THREE.Group(), lift = new THREE.Group();
  const box = new THREE.Mesh(BOX, MATS[pi]);
  lift.add(box); pivot.add(lift);
  const sh = new THREE.Mesh(SH_G, new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.3, color: 0x000000 }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -CH / 2 - 2.4; pivot.add(sh);
  parent.add(pivot);
  return { pi, pivot, lift, box, sh, hover: 0, phase: Math.random() * TAU };
}
const setProduct = (c, pi) => { c.pi = pi; c.box.material = c.hinge ? OPEN[pi].body : MATS[pi];
  if (c.hinge) { c.inner.material = OPEN[pi].inner; c.flap.material = OPEN[pi].flap; c.pic.material.map = OPEN[pi].pic; c.pic.material.needsUpdate = true; } };

// the carousel
const rail = new THREE.Group(); scene.add(rail);
const ring = Array.from({ length: N }, (_, j) => { const c = makeCarton(j % NP, rail); c.j = j; c.box.userData.j = j; makeOpenable(c); return c; });
// the one that leaves the carousel, turns over, and lands on the shelf
const flyer = makeCarton(0); flyer.pivot.visible = false; makeOpenable(flyer);
// one per shelf card
const shelfC = PRODUCTS.map((_, i) => { const c = makeCarton(i); c.pivot.visible = false; c.hop = 1; c.lt = 0; c.solo = 0; makeOpenable(c); return c; });
// the three routine slots
const setC = [0, 1, 2].map(() => { const c = makeCarton(0); c.pivot.visible = false; c.sh.visible = false; c.t = 1; c.out = 1; c.from = null; c.on = false; return c; });

/* ---------- anchors: page boxes that say where a carton stands (height = one carton) ---------- */
function pose(el) {
  const r = el.getBoundingClientRect();
  return { x: ((r.left + r.width / 2) / innerWidth - 0.5) * visW, y: -((r.top + r.height / 2) / innerHeight - 0.5) * VIS_H, s: (r.height / innerHeight) * VIS_H / CH };
}
const onScreen = (r, m = 0.3) => r.bottom > -innerHeight * m && r.top < innerHeight * (1 + m);

/* ---------- state ---------- */
let target = 0, pos = 0, vel = 0;           // carousel index (unbounded); pos springs to target
let current = -1, auto = !REDUCED, lastInput = performance.now(), hovered = -1;
let mx = 0, my = 0, smx = 0, smy = 0;
const mod = (a, n) => ((a % n) + n) % n;
const wrapK = (k) => mod(k + N / 2, N) - N / 2;

/* ---------- hero page: name, number, colour, floating ingredients ---------- */
const hero = $("#hero"), nameEl = $("#name"), numEl = $("#num"), kindEl = $("#kind");
// the big name: the old word rises out while the new one rises in, both in the same spot
function setName(text) {
  nameEl.querySelectorAll(".w:not(.gone)").forEach((w) => {
    w.classList.add("gone");
    [...w.children].forEach((sp, i) => { sp.style.transitionDelay = `${i * 0.02}s`; sp.classList.add("out"); });
    setTimeout(() => w.remove(), 900);
  });
  const w = document.createElement("span"); w.className = "w";
  [...text].forEach((ch, i) => { const sp = document.createElement("span"); sp.textContent = ch === " " ? " " : ch; sp.className = "pre"; sp.style.transitionDelay = `${0.14 + i * 0.026}s`; w.appendChild(sp); });
  nameEl.appendChild(w);
  w.getBoundingClientRect();
  requestAnimationFrame(() => [...w.children].forEach((sp) => sp.classList.remove("pre")));
}
// a fixed constellation of floaters; each shows one product's ingredient, blurred by depth
const FL = [
  { x: "9%", y: "20%", s: "120px", b: "5px", r: "-14deg", d: 0.5, pi: 2 },
  { x: "22%", y: "74%", s: "84px", b: "7px", r: "18deg", d: 0.35, pi: 3 },
  { x: "36%", y: "13%", s: "70px", b: "3px", r: "8deg", d: 0.7, pi: 1 },
  { x: "66%", y: "12%", s: "92px", b: "2px", r: "-10deg", d: 0.8, pi: 4 },
  { x: "88%", y: "19%", s: "130px", b: "4px", r: "12deg", d: 0.6, pi: 0 },
  { x: "81%", y: "77%", s: "96px", b: "8px", r: "-20deg", d: 0.3, pi: 2 },
  { x: "5%", y: "56%", s: "80px", b: "10px", r: "26deg", d: 0.25, pi: 1 },
];
const flEls = FL.map((f) => {
  const im = document.createElement("img"); im.alt = "";
  Object.entries({ "--x": f.x, "--y": f.y, "--s": f.s, "--b": f.b, "--r": f.r, "--o": 0 }).forEach(([k, v]) => im.style.setProperty(k, v));
  $("#floaters").appendChild(im); return im;
});
function setFloaters(pi) {
  // every product's ingredient floats somewhere; the current product's come forward, sharper
  FL.forEach((f, i) => {
    const el = flEls[i];
    if (!PICS[f.pi]) { el.style.setProperty("--o", 0); return; }
    if (!el.getAttribute("src")) el.src = src(PRODUCTS[f.pi].img);
    const on = f.pi === pi;
    el.style.setProperty("--o", on ? 1 : 0.5);
    el.style.setProperty("--b", on ? `${parseFloat(f.b) * 0.3}px` : f.b);
    el.style.setProperty("--k", on ? 1.18 : 0.92);
  });
}
const root = document.documentElement;
function select(pi) {
  if (pi === current) return; current = pi;
  const p = PRODUCTS[pi];
  root.style.setProperty("--bg", p.bg); root.style.setProperty("--ink", p.ink); root.style.setProperty("--accent", p.board);
  kindEl.textContent = `${p.kind} · ${p.size}`;
  setName(p.name);
  $("#heroPrice").textContent = `$${p.price}`; $("#heroAdd").dataset.price = `$${p.price}`;
  numEl.textContent = String(pi + 1).padStart(2, "0");
  const fa = $("#factActive"); if (fa) fa.textContent = `${p.active}. ${p.line}`;
  setFloaters(pi);
  setProduct(flyer, pi);
  relight(p.bg);
}

/* ---------- hero input ---------- */
const go = (d) => { target += d; lastInput = performance.now(); };
$("#next").addEventListener("click", () => go(1));
$("#prev").addEventListener("click", () => go(-1));
$("#heroAdd").addEventListener("click", () => {
  // the centred carton stands on the rail anchor, a third bigger than the rest
  const r = railAnchor.getBoundingClientRect(), h = r.height * 1.34, w = (h * CW) / CH;
  addToBag([{ pi: current, from: { left: r.left + r.width / 2 - w / 2, top: r.top + r.height / 2 - h / 2, width: w, height: h } }]);
});
const autoBtn = $("#auto");
autoBtn.setAttribute("aria-pressed", String(auto));
autoBtn.addEventListener("click", () => { auto = !auto; autoBtn.setAttribute("aria-pressed", String(auto)); lastInput = performance.now(); });
addEventListener("keydown", (e) => { if (scrollY > innerHeight * 0.5) return; if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); });
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pick(e) {
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(ring.filter((c) => c.pivot.visible).map((c) => c.box))[0];
  return hit ? hit.object.userData.j : -1;
}
let down = null;
addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
hero.addEventListener("pointermove", (e) => {
  if (down) { const dx = e.clientX - down.x; if (Math.abs(dx) > 6) down.moved = true; target = down.t - dx / (innerWidth * 0.16); lastInput = performance.now(); return; }
  hovered = e.target.closest("a, button") ? -1 : pick(e); hero.classList.toggle("hand", hovered >= 0);
});
hero.addEventListener("pointerdown", (e) => { if (e.target.closest("a, button")) return; down = { x: e.clientX, t: target, moved: false }; hero.setPointerCapture(e.pointerId); });
hero.addEventListener("pointerup", (e) => {
  const d = down; down = null; if (!d) return;
  if (d.moved) { target = Math.round(target); return; }
  const j = pick(e); if (j < 0) return;
  go(Math.round(wrapK(j - pos)));
});
hero.addEventListener("pointerleave", () => { hovered = -1; });

/* ---------- bag ---------- */
/* the bag: each box flies to it in an arc; clicking it opens the side drawer */
const bagEl = $(".bag"), floatEl = $(".bag-float"), cartEl = $("#cart");
const counts = PRODUCTS.map(() => 0);
let saved = 0, FRONTS = null;
const front = (pi) => (FRONTS ||= MATS.map((m) => m[4].map.image.toDataURL("image/jpeg", 0.86)))[pi];
const bagTarget = () => (floatEl && floatEl.classList.contains("show") ? floatEl : bagEl);
function bump(el) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); setTimeout(() => el.classList.remove("bump"), 320); }
function renderBag() {
  const n = counts.reduce((a, b) => a + b, 0);
  document.querySelectorAll("#bagCount, .bag-float b, #cartN").forEach((e) => (e.textContent = n));
  if (!cartEl) return;
  const list = $("#cartList"); list.replaceChildren();
  let sum = 0;
  counts.forEach((q, i) => {
    if (!q) return;
    const p = PRODUCTS[i]; sum += q * p.price;
    const li = document.createElement("li");
    li.innerHTML = `<img src="${front(i)}" alt=""><div><b>${p.full}</b><span>${p.kind} · ${p.size}</span>
      <div class="qty"><button type="button" data-d="-1" aria-label="One less">−</button><output>${q}</output><button type="button" data-d="1" aria-label="One more">+</button></div></div><em>$${q * p.price}</em>`;
    li.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { counts[i] = Math.max(0, counts[i] + +b.dataset.d); if (+b.dataset.d < 0) saved = 0; renderBag(); }));
    list.appendChild(li);
  });
  if (!n) saved = 0;
  $("#cartSave").hidden = !saved; $("#cartSaveV").textContent = `−$${saved}`;
  $("#cartSum").textContent = `$${sum - saved}`;
  cartEl.classList.toggle("empty", n === 0);
}
// items: [{ pi, from }], from = the screen box the carton flies from
function addToBag(items, setSave = 0) {
  saved += setSave;
  items.forEach(({ pi, from }, k) => {
    const land = () => { counts[pi]++; renderBag(); bump(bagTarget()); };
    if (REDUCED || !from) return land();
    const to = bagTarget().getBoundingClientRect();
    const h = Math.min(from.height, 280), w = (h * CW) / CH;
    const im = document.createElement("img"); im.className = "fly"; im.src = front(pi); im.alt = "";
    im.style.width = `${w}px`; im.style.height = `${h}px`; document.body.appendChild(im);
    const x0 = from.left + from.width / 2 - w / 2, y0 = from.top + from.height / 2 - h / 2;
    const x1 = to.left + to.width / 2 - w / 2, y1 = to.top + to.height / 2 - h / 2;
    const arc = Math.max(90, Math.abs(y1 - y0) * 0.3), frames = [];
    for (let s = 0; s <= 20; s++) {
      const u = s / 20, e = u * u * (3 - 2 * u);
      frames.push({ transform: `translate(${mix(x0, x1, e)}px,${mix(y0, y1, e) - Math.sin(Math.PI * e) * arc}px) rotate(${e * 14}deg) scale(${mix(1, 0.12, e * e)})`, opacity: e > 0.88 ? (1 - e) / 0.12 : 1 });
    }
    const a = im.animate(frames, { duration: 860, delay: k * 150, fill: "both" });
    a.onfinish = () => { im.remove(); land(); };
  });
}
function openCart(on) {
  if (!cartEl) return;
  cartEl.classList.toggle("open", on); cartEl.setAttribute("aria-hidden", String(!on));
  if (on) cartEl.querySelector(".cart-panel").focus();
}
[bagEl, floatEl].forEach((el) => el?.addEventListener("click", (e) => { if (!cartEl) return; e.preventDefault(); openCart(true); }));
cartEl?.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => openCart(false)));
addEventListener("keydown", (e) => { if (e.key === "Escape") openCart(false); });
cartEl?.querySelector(".cart-go")?.addEventListener("click", (e) => { e.currentTarget.textContent = "Demo store: checkout goes here"; });
renderBag();

/* ---------- shelf ---------- */
// (each later section is optional: the page works with just the hero)
const cardsEl = $("#cards");
if (cardsEl) PRODUCTS.forEach((p, i) => {
  const c = document.createElement("article"); c.className = "card"; c.style.setProperty("--c", p.board);
  c.innerHTML = `<div class="tint"></div><div class="anchor"></div><h3>${p.name}</h3><p class="meta">${p.line}</p>
    <div class="row"><span class="price">$${p.price}</span><button class="add" type="button">Add to bag</button></div>`;
  c.addEventListener("pointerenter", () => (shelfC[i].lt = 1));
  c.addEventListener("pointerleave", () => (shelfC[i].lt = 0));
  c.querySelector(".add").addEventListener("click", () => { addToBag([{ pi: i, from: c.querySelector(".anchor").getBoundingClientRect() }]); shelfC[i].hop = 0; });
  cardsEl.appendChild(c);
});
const cardAnchors = cardsEl ? [...cardsEl.querySelectorAll(".anchor")] : [];

/* ---------- routine: pick three, they fly into the set ---------- */
const picksEl = $("#picks"), slotEls = picksEl ? [...document.querySelectorAll(".slot")] : [], slotAnchors = slotEls.map((s) => s.querySelector(".anchor"));
const chosen = [-1, -1, -1];
if (picksEl) PRODUCTS.forEach((p, i) => {
  const b = document.createElement("button"); b.type = "button"; b.className = "pick"; b.dataset.i = i; b.setAttribute("aria-pressed", "false");
  b.style.setProperty("--c", p.board);
  b.innerHTML = `<span class="sw">${PICS[i] ? `<img src="${src(p.img)}" alt="">` : ""}</span><span>${p.name}</span><span class="dot"></span>`;
  b.addEventListener("click", () => togglePick(i, b));
  picksEl.appendChild(b);
});
function togglePick(i, btn) {
  const at = chosen.indexOf(i);
  if (at >= 0) return removeSlot(at);
  const free = chosen.indexOf(-1); if (free < 0) return;
  chosen[free] = i;
  const c = setC[free]; setProduct(c, i);
  const from = pose(btn.querySelector(".sw")); from.s *= 0.9;
  c.from = from; c.t = REDUCED ? 1 : 0; c.on = true;
  routineUI();
}
function removeSlot(k) { chosen[k] = -1; setC[k].on = false; setC[k].out = 0; routineUI(); }
slotEls.forEach((s, k) => s.querySelector(".x").addEventListener("click", () => removeSlot(k)));
const addSet = $("#addSet");
function routineUI() {
  if (!picksEl) return;
  const n = chosen.filter((v) => v >= 0).length;
  picksEl.querySelectorAll(".pick").forEach((b) => {
    const on = chosen.includes(+b.dataset.i);
    b.setAttribute("aria-pressed", String(on)); b.disabled = !on && n >= 3;
  });
  slotEls.forEach((s, k) => s.classList.toggle("full", chosen[k] >= 0));
  $("#setCount").textContent = `${n} of 3`;
  const sum = chosen.reduce((a, v) => a + (v >= 0 ? PRODUCTS[v].price : 0), 0);
  addSet.disabled = n < 3;
  addSet.innerHTML = n < 3 ? `Pick ${3 - n} more` : `Add the set · $${Math.round(sum * 0.85)} <s>$${sum}</s>`;
}
addSet?.addEventListener("click", () => {
  const sum = chosen.reduce((a, v) => a + (v >= 0 ? PRODUCTS[v].price : 0), 0);
  addToBag(chosen.map((pi, k) => ({ pi, from: slotAnchors[k].getBoundingClientRect() })), sum - Math.round(sum * 0.85));
  setC.forEach((c) => (c.t = 0.55));
});
routineUI();

/* ---------- layout ---------- */
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  visW = VIS_H * camera.aspect;
}
addEventListener("resize", resize); resize();

/* ---------- frame ---------- */
const STEP = 0.34, R = 32;
const railAnchor = $("#railAnchor"), turnAnchor = $("#turnAnchor");
const insideEl = $("#inside"), shelfEl = $("#shelf"), routineEl = $("#routine");
const NONE = { top: 1e6, bottom: 1e6, height: 1, left: 0, right: 0 };
const rect = (el) => (el ? el.getBoundingClientRect() : NONE);
const facts = [...document.querySelectorAll("#facts li")];
const v3 = new THREE.Vector3();
let last = performance.now();
select(0);
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000, H = innerHeight;
  smx += (mx - smx) * Math.min(1, dt * 4); smy += (my - smy) * Math.min(1, dt * 4);

  // scroll stages: hero → inside (a), turning while pinned (t1), inside → shelf (b)
  const ir = rect(insideEl), sr = rect(shelfEl), hr = hero.getBoundingClientRect();
  const a = smooth(clamp(1 - ir.top / H));
  const t1 = clamp(-ir.top / (ir.height - H));
  const b = smooth(clamp((H * 0.95 - sr.top) / (H * 0.8)));
  facts.forEach((li, k) => li.classList.toggle("on", t1 > 0.1 + k * 0.16));
  const inHero = a < 0.02;

  // carousel: autoplay only while the hero is in view
  if (auto && inHero && !down && now - lastInput > 5200 && !document.hidden) { target += 1; lastInput = now; }
  if (!inHero) target = Math.round(target);
  const k = down ? 60 : 26, damp = down ? 14 : 8.2;
  vel += ((target - pos) * k - vel * damp) * dt; pos += vel * dt;
  const settling = Math.abs(target - pos) < 0.5;
  if (settling && mod(Math.round(target), NP) !== current) select(mod(Math.round(target), NP));
  else if (!settling && Math.abs(Math.round(pos) - pos) < 0.2 && mod(Math.round(pos), NP) !== current) select(mod(Math.round(pos), NP));

  const pr = pose(railAnchor);
  rail.position.set(pr.x, pr.y, 0); rail.scale.setScalar(pr.s);
  rail.visible = hr.bottom > 0;
  let centre = null, best = 9;
  for (const c of ring) {
    const kk = wrapK(c.j - pos), ang = kk * STEP;
    if (Math.abs(kk) < best) { best = Math.abs(kk); centre = c; }
    const near = Math.max(0, 1 - Math.abs(kk));
    c.pivot.position.set(ang * R * 0.96, -(1 - Math.cos(ang)) * R * 0.3, (Math.cos(ang) - 1) * R);
    c.pivot.scale.setScalar(1 + 0.34 * near * near);
    c.pivot.visible = Math.abs(kk) < 3.6;
    c.hover += ((hovered === c.j ? 1 : 0) - c.hover) * Math.min(1, dt * 10);
    const bob = REDUCED ? 0 : Math.sin(t * 1.1 + c.phase) * 0.35;
    c.lift.position.y = bob + c.hover * 0.9;
    c.lift.rotation.y = ang * 0.62 + near * (smx * 0.5 + (REDUCED ? 0 : Math.sin(t * 0.7) * 0.06)) + c.hover * 0.12;
    c.lift.rotation.x = near * smy * 0.18;
    c.lift.rotation.z = -ang * 0.16 + (REDUCED ? 0 : Math.sin(t * 0.9 + c.phase) * 0.015);
    c.sh.position.y = -CH / 2 - 2.4 - bob - c.hover * 0.9;
  }
  // the centred carton opens and its ingredient rises out; the rest close (fast while the carousel moves)
  const still = Math.abs(target - pos) < 0.08 && Math.abs(vel) < 0.3 && !down && a < 0.001;
  for (const c of ring) {
    const on = c === centre && still;
    const o = openCarton(c, dt, on, t);
    c.lift.rotation.x += o * 0.2;                    // tip it toward us so the open top shows
  }

  // the flyer takes the centre carton's place as soon as the page scrolls on
  const flying = a > 0.001;
  if (centre) centre.pivot.visible = centre.pivot.visible && !flying;
  flyer.pivot.visible = flying;
  if (flying && centre) {
    centre.box.getWorldPosition(v3);
    const s0 = centre.pivot.scale.x * rail.scale.x;
    const pt = turnAnchor ? pose(turnAnchor) : { x: v3.x, y: v3.y, s: s0 }, ps = cardAnchors[current] ? pose(cardAnchors[current]) : pt;
    const x = mix(mix(v3.x, pt.x, a), ps.x, b), y = mix(mix(v3.y, pt.y, a), ps.y, b), s = mix(mix(s0, pt.s, a), ps.s, b);
    flyer.pivot.position.set(x, y, mix(v3.z, 0, a));
    flyer.pivot.scale.setScalar(s);
    // turned over while the copy is read, turned back as it lands on the shelf
    const turn = Math.PI * ease(clamp(t1 * 1.25)) + Math.PI * ease(b);
    flyer.lift.rotation.set(mix(0, 0.08, a) * (1 - b), mix(centre.lift.rotation.y, 0, a) + turn + Math.sin(t * 0.6) * 0.08 * a * (1 - b), mix(centre.lift.rotation.z, -0.04, a) * (1 - b));
    flyer.lift.position.y = Math.sin(t * 1.1) * 0.3 * (1 - b);
    flyer.sh.material.opacity = 0.3 * (1 - a) + 0.18 * b;
    const fo = openCarton(flyer, dt, onScreen(sr) && b > 0.92, t);
    flyer.lift.rotation.x += fo * 0.12;
    flyer.solo = clamp((flyer.solo || 0) + ((onScreen(sr) && b > 0.92 && flyer.rise >= 0.999 ? 1 : -1) * dt) / 0.45);
    const fsolo = ease(flyer.solo);
    flyer.pic.position.y = mix(flyer.pic.position.y, 0, fsolo);
    flyer.pic.scale.multiplyScalar(1 + fsolo * 0.4);
    flyer.box.visible = flyer.inner.visible = flyer.hinge.visible = fsolo < 0.5;
  } else { flyer.open = flyer.rise = flyer.solo = 0; flyer.pic.visible = false; flyer.box.visible = flyer.inner.visible = flyer.hinge.visible = true; }

  // the shelf: the others rise into their cards
  const shelfOn = onScreen(sr);
  shelfC.forEach((c, i) => {
    if (i === current || !shelfOn) { c.pivot.visible = false; c.open = c.rise = c.solo = 0; c.pic.visible = false; c.box.visible = c.inner.visible = c.hinge.visible = true; return; }
    const kk = ease(clamp(b * 1.6 - 0.2 - Math.abs(i - current) * 0.1));
    c.pivot.visible = kk > 0.001; if (!c.pivot.visible) return;
    const p = pose(cardAnchors[i]);
    c.hover += (c.lt - c.hover) * Math.min(1, dt * 8);
    if (c.hop < 1) c.hop = Math.min(1, c.hop + dt / 0.7);
    const hop = c.hop < 1 ? Math.sin(Math.PI * c.hop) * 1.4 : 0;
    c.pivot.position.set(p.x, p.y + (1 - kk) * -VIS_H * 0.8, 0);
    c.pivot.scale.setScalar(p.s);
    c.lift.position.y = c.hover * 0.8 + hop;
    c.lift.rotation.set(0.05, Math.sin(t * 0.6 + i * 1.7) * 0.2 + c.hover * 0.5 + (c.hop < 1 ? ease(c.hop) * TAU : 0), (1 - kk) * (i < current ? 0.4 : -0.4));
    // once it has settled in its card, the lid opens and the product rises out
    const o = openCarton(c, dt, kk > 0.92, t);
    c.lift.rotation.x += o * 0.12;
    // then the carton steps aside and the product image stays, centred in the card
    c.solo = clamp(c.solo + ((kk > 0.92 && c.rise >= 0.999 ? 1 : -1) * dt) / 0.45);
    const solo = ease(c.solo);
    c.pic.position.y = mix(c.pic.position.y, 0, solo);
    c.pic.scale.multiplyScalar(1 + solo * 0.4);
    c.box.visible = c.inner.visible = c.hinge.visible = solo < 0.5;
  });

  // the routine set
  const rr = rect(routineEl), setOn = !!routineEl && onScreen(rr);
  setC.forEach((c, i) => {
    if (c.on) { c.t = Math.min(1, c.t + dt / 0.85); c.out = 1; }
    else if (c.out < 1) c.out = Math.min(1, c.out + dt / 0.45);
    c.pivot.visible = setOn && (c.on || c.out < 1);
    if (!c.pivot.visible) return;
    const to = pose(slotAnchors[i]);
    if (c.on) {
      const e = ease(c.t), from = c.from || to;
      c.pivot.position.set(mix(from.x, to.x, e), mix(from.y, to.y, e) + Math.sin(Math.PI * e) * 4, Math.sin(Math.PI * e) * 6);
      c.pivot.scale.setScalar(mix(from.s, to.s, e));
      c.lift.rotation.set(0.06, (1 - e) * TAU + Math.sin(t * 0.7 + i * 2) * 0.14 + (i - 1) * -0.14, (1 - e) * 0.5);
      c.lift.position.y = Math.sin(t * 1.2 + i) * 0.25 * e;
    } else {
      const e = ease(c.out);
      c.pivot.scale.setScalar(to.s * (1 - e));
      c.lift.rotation.y += dt * 8;
    }
  });

  // floaters drift against the pointer, by depth
  floatEl?.classList.toggle("show", hr.bottom < 90);
  if (hr.bottom > 0) FL.forEach((f, i) => {
    const el = flEls[i], d = f.d;
    el.style.setProperty("--px", `${(-smx * 60 * d + Math.sin(t * 0.5 + i) * 6).toFixed(1)}px`);
    el.style.setProperty("--py", `${(-smy * 40 * d + Math.cos(t * 0.6 + i * 1.7) * 8).toFixed(1)}px`);
  });
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
hero.dataset.live = "1";
bootResults({ products: PRODUCTS, results: opts.results, base: BASE });
window.__dewly = { select, camera };
return window.__dewly;
}
