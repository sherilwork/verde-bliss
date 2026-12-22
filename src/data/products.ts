/**
 * The range. Each product is one carton.
 * bg = the page colour while it's chosen, board = the carton colour, ink = type on the carton,
 * img = the ingredient cut-out in public/img/ (printed on the box and rising out of it).
 */
export type Product = {
  id: string; price: number; line: string; name: string; full: string; kind: string;
  size: string; active: string; bg: string; board: string; ink: string; img: string; art?: string;
};

export const PRODUCTS: Product[] = [
  { id: "vitc", price: 34, line: "Brightens dull skin and fades dark spots.", name: "Vitamin C", full: "Vitamin C Serum", kind: "Serum", size: "30 ml · 1 fl oz", active: "15% L-ascorbic acid",
    bg: "#f4d7b4", board: "#f29a35", ink: "#2a1608", img: "img/vitc.png" },
  { id: "hyal", price: 29, line: "Holds water in the skin all day.", name: "Hyaluronic", full: "Hyaluronic Dew", kind: "Gel cream", size: "50 ml · 1.7 fl oz", active: "2% hyaluronic acid + aloe",
    bg: "#d4e4ef", board: "#93c4e4", ink: "#0f2433", img: "img/hyal.png" },
  { id: "retn", price: 38, line: "Smooths lines while you sleep.", name: "Retinol", full: "Retinol Night", kind: "Night oil", size: "30 ml · 1 fl oz", active: "0.3% retinol + lavender",
    bg: "#dcd4ee", board: "#9f8fd4", ink: "#1b1433", img: "img/retn.png" },
  { id: "niac", price: 26, line: "Calms redness and tightens pores.", name: "Niacinamide", full: "Niacinamide Calm", kind: "Serum", size: "30 ml · 1 fl oz", active: "10% niacinamide + green tea",
    bg: "#dbe4d0", board: "#f0e9da", ink: "#1d3a25", img: "/img/own/verde-bottle.png", art: "/img/own/verde-niac.png" },
  { id: "rose", price: 32, line: "Rebuilds a stressed skin barrier.", name: "Rose Barrier", full: "Rose Barrier Cream", kind: "Cream", size: "50 ml · 1.7 fl oz", active: "Shea butter + rose oil",
    bg: "#f1d5d4", board: "#e6a2a5", ink: "#33140f", img: "img/rose.png" },
];

/**
 * Before / after, one pair per product: public/img/results/<id>-before.jpg and <id>-after.jpg.
 * k = the concern, v = the result line, cap = the caption on the photo.
 */
export const RESULTS: Record<string, { k: string; v: string; cap: string }> = {
  vitc: { k: "Dark spots", v: "Visibly lighter in 6 weeks", cap: "Ana, 34 · Vitamin C Serum, mornings" },
  hyal: { k: "Dry, tight skin", v: "Plumper by day 3", cap: "Joel, 41 · Hyaluronic Dew, twice daily" },
  retn: { k: "Fine lines", v: "Softer around the eyes", cap: "Marta, 47 · Retinol Night, three nights a week" },
  niac: { k: "Pores and oil", v: "Less shine by noon", cap: "Rui, 26 · Niacinamide Calm, twice daily" },
  rose: { k: "Redness", v: "Calmer in 2 weeks", cap: "Inês, 38 · Rose Barrier Cream, nightly" },
};
