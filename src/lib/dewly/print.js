// The carton print, drawn on canvas: front, back, side, top. Sizes in cm, PX pixels per cm.
export const CW = 4.6, CH = 11.2, CD = 4.6; // a serum carton: width, height, depth (cm)
const PX = 120;

const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.round(w * PX); c.height = Math.round(h * PX); return c; };
// one typeface for the print: the page's own (set by setFace from the engine)
let FONT = "system-ui, sans-serif", SERIF = FONT;
export function setFace(f) { FONT = SERIF = f; }
function serif(ctx, size, italic = false, weight = 500) { ctx.fontStretch = "normal"; ctx.font = `${italic ? "italic " : ""}${weight} ${size}px ${SERIF}`; }
function font(ctx, weight, size, stretch = "normal") { ctx.fontStretch = stretch; ctx.font = `${weight} ${size}px ${FONT}`; }

// coated board: the colour, a faint fibre grain and a soft light falloff
function board(ctx, w, h, col) {
  ctx.fillStyle = col; ctx.fillRect(0, 0, w, h);
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "rgba(255,255,255,0.10)"); g.addColorStop(1, "rgba(0,0,0,0.05)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const img = ctx.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 7; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  ctx.putImageData(img, 0, 0);
}
function spaced(ctx, text, x, y, track) { // letter-spaced text, centred on x
  const ws = [...text].map((ch) => ctx.measureText(ch).width);
  const total = ws.reduce((a, b) => a + b, 0) + track * (ws.length - 1);
  let cx = x - total / 2;
  [...text].forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += ws[i] + track; });
}
function fitLines(ctx, lines, maxW, weight, size, stretch) {
  let s = size; font(ctx, weight, s, stretch);
  while (Math.max(...lines.map((l) => ctx.measureText(l).width)) > maxW && s > 10) { s -= 2; font(ctx, weight, s, stretch); }
  return s;
}
// fill a box with an image, cropping the overflow (keeps its proportions)
function cover(ctx, im, W, H) {
  const k = Math.max(W / im.width, H / im.height), w = im.width * k, h = im.height * k;
  ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
}

let NAME_SIZE = 0;
export function nameSize(products) {
  const x = document.createElement("canvas").getContext("2d"), maxW = CW * PX * 0.84;
  const lines = products.flatMap((p) => p.full.split(" "));
  NAME_SIZE = fitLines(x, lines, maxW, 600, 116);
  return NAME_SIZE;
}
export function drawFront(p, pic, art) {
  const c = mk(CW, CH), x = c.getContext("2d"), W = c.width, H = c.height;
  if (art) { cover(x, art, W, H); return c; }
  board(x, W, H, p.board);
  x.fillStyle = p.ink; x.textAlign = "left"; x.textBaseline = "alphabetic";
  // wordmark
  serif(x, 92); spaced(x, "dewly", W / 2, 150, 1);
  // the ingredient, standing on the board with a soft shadow
  const box = { x: W * 0.06, y: H * 0.2, w: W * 0.88, h: W * 0.88 };
  if (pic) {
    x.save(); x.shadowColor = "rgba(0,0,0,0.22)"; x.shadowBlur = 40; x.shadowOffsetY = 18;
    const k = Math.min(box.w / pic.width, box.h / pic.height);
    x.drawImage(pic, box.x + (box.w - pic.width * k) / 2, box.y + (box.h - pic.height * k) / 2, pic.width * k, pic.height * k);
    x.restore();
  } else {
    x.fillStyle = "rgba(255,255,255,0.35)"; x.beginPath(); x.arc(W / 2, box.y + box.h / 2, box.w * 0.36, 0, Math.PI * 2); x.fill();
    x.fillStyle = p.ink;
  }
  // the name
  const lines = p.full.split(" ");
  const top = box.y + box.h + 40;
  const s = NAME_SIZE || fitLines(x, lines, W * 0.84, 600, 116); font(x, 600, s); x.letterSpacing = "-3px";
  lines.forEach((l, i) => { const w = x.measureText(l).width; x.fillText(l, (W - w) / 2, top + s * 0.9 * (i + 1)); });
  // kind, active, size
    x.letterSpacing = "0px"; font(x, 500, 30); const a = p.active; x.fillText(a, (W - x.measureText(a).width) / 2, H - 170);
  font(x, 500, 26); spaced(x, p.size.toUpperCase(), W / 2, H - 80, 5);
  return c;
}

export function drawBack(p) {
  const c = mk(CW, CH), x = c.getContext("2d"), W = c.width, H = c.height;
  board(x, W, H, p.board);
  x.fillStyle = p.ink; x.textBaseline = "alphabetic";
  const L = 50;
  serif(x, 76); x.fillText("What's in it", L, 140);
  font(x, 500, 30);
  const facts = [["Active", p.active], ["Skin type", "All, even sensitive"], ["Fragrance", "None added"], ["pH", "5.5"], ["Made in", "Lisbon, Portugal"]];
  facts.forEach(([k, v], i) => {
    const y = 240 + i * 92; font(x, 600, 24); x.globalAlpha = 0.65; x.fillText(k.toUpperCase(), L, y);
    x.globalAlpha = 1; font(x, 500, 34); x.fillText(v, L, y + 42);
  });
  serif(x, 56); x.fillText("How to use", L, 800);
  font(x, 500, 30);
  ["Two drops on clean skin,", "morning and night.", "Press in, don't rub.", "Follow with SPF by day."].forEach((t, i) => x.fillText(t, L, 860 + i * 44));
  // barcode
  const bx = L, by = H - 260, bw = W - L * 2;
  x.fillStyle = "#fbfaf6"; x.fillRect(bx, by, bw, 170); x.fillStyle = "#111";
  let cx = bx + 24; while (cx < bx + bw - 24) { const w = 2 + Math.floor(Math.random() * 3) * 2; x.fillRect(cx, by + 18, w, 110); cx += w + 2 + Math.floor(Math.random() * 3) * 2; }
  font(x, 500, 22); x.fillText("5 060 412 " + p.id.length + "08 13", bx + 24, by + 158);
  font(x, 600, 22); x.fillText("DERMATOLOGIST TESTED · VEGAN", L, H - 46);
  return c;
}

export function drawSide(p, flip) {
  const c = mk(CD, CH), x = c.getContext("2d"), W = c.width, H = c.height;
  board(x, W, H, p.board);
  x.fillStyle = p.ink; x.save(); x.translate(W / 2, H / 2); x.rotate(flip ? Math.PI / 2 : -Math.PI / 2);
  const t = p.full; let s = 92; font(x, 600, s);
  while (x.measureText(t).width > H * 0.78) { s -= 2; font(x, 600, s); }
  x.textBaseline = "middle"; x.fillText(t, -x.measureText(t).width / 2, -60);
  serif(x, 46); spaced(x, "dewly " + p.kind.toLowerCase(), 0, 70, 1);
  x.restore();
  return c;
}

export function drawTop(p) {
  const c = mk(CW, CD), x = c.getContext("2d"), W = c.width, H = c.height;
  board(x, W, H, p.board);
  x.fillStyle = p.ink; x.textBaseline = "middle"; serif(x, 84); spaced(x, "dewly", W / 2, H / 2, 1);
  return c;
}
// the inside of the carton: unprinted board with a little of the print colour showing through
export function drawInside(p) {
  const c = mk(2, 2), x = c.getContext("2d");
  board(x, c.width, c.height, "#ece4d8"); x.globalAlpha = 0.3; x.fillStyle = p.board; x.fillRect(0, 0, c.width, c.height); x.globalAlpha = 1;
  return c;
}
