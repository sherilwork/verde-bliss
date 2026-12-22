# AGENTS.md

> **Isko har meaningful change ke baad update karte rahana.** Ye file project ka living summary hai: kya ban raha hai, kyun, kya done hua, kya pending hai. Purani baatein delete mat karo agar wo abhi bhi valid hain; status badlo.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

---

# Dewly / VerdeBliss project

## Kya ban raha hai

Ek one-page skincare shop (Dewly template ka reproduction), ab dhire-dhire VerdeBliss brand ki taraf customize ho raha hai:

- **Hero:** 3D carton ka carousel (three.js), centre wala carton khulta hai, ingredient bahar rise hota hai, bada product naam, floating ingredient images, har product ka apna page colour.
- **Bag:** flying box animation + side drawer (quantity, subtotal, discount).
- **Inside:** pinned section jahan carton turn ho ke back label dikhata hai aur facts scroll par light up hote hain.
- **Shelf:** per-product card, har card mein carton.
- **Results:** per-product before/after slider.
- **Routine:** pick-three set builder, discount ke saath.
- **Footer:** say line, newsletter, columns, bada wordmark.

## Thinking / approach

- Page **data-driven** hai: `src/data/products.ts` mein product add/edit karo, poora page (hero, shelf, set, results tabs, bag) khud follow karta hai.
- 3D cartons **image assets nahi** hain: `BoxGeometry` + canvas par drawn print textures (`print.js`). Sirf ingredient cut-outs images hain.
- Carton ka opening / rise / lighting / shadows engine ka hissa hai; products badalne ke liye usse chhedna nahi padta.
- Fonts `next/font` se, hosted images `BASE` se aati hain (`src/lib/asset.ts`).

## Tech stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript
- Tailwind CSS v4 (par styles `globals.css` mein custom CSS hain)
- three.js 0.185.1 (plain three.js, **React Three Fiber nahi**)
- Font: Host Grotesk via `next/font/google`

## File map

- `src/app/page.tsx` — page order: Hero → Inside → Shelf → Results → Routine → Footer, plus `#gl` canvas, Cart, Motion.
- `src/app/globals.css` — saari styling.
- `src/app/layout.tsx` — font + metadata.
- `src/components/Hero.tsx` — hero markup (`#floaters`, `#name`, `#railAnchor`, stage, header).
- `src/components/Motion.tsx` — client boot: `bootDewly({ products, results, base, font })`.
- `src/components/Inside.tsx`, `Shelf.tsx`, `Results.tsx`, `Routine.tsx`, `Footer.tsx`, `NewsletterForm.tsx`, `Cart.tsx`.
- `src/lib/dewly/engine.js` — 3D scene, carousel, opening, flyer, shelf/set placements, floaters, rAF loop, bag logic.
- `src/lib/dewly/print.js` — carton faces (front/back/side/top/inside) canvas par.
- `src/lib/dewly/results.js` — results slider + footer wordmark fit.
- `src/data/products.ts` — `PRODUCTS` + `RESULTS`.
- `src/data/site.ts` — brand, nav, footer words.
- `src/lib/asset.ts` — `BASE` (hosted assets) + `asset()`.
- `public/img/own/` — locally added product artwork.

## Abhi tak kya kiya

- Poora project setup: Next 16 + React 19 + three 0.185.1, 13 original template files.
- Saare sections bana diye: hero, inside, shelf, results, routine, footer (sirf opening section ka source mila tha, baaki sections structure se banaye).
- `loadImg` mein `crossOrigin = "anonymous"` fix (hosted images canvas ko taint karti thi → WebGL `texSubImage2D` SecurityError).
- VerdeBliss Niacinamide packaging front art carton par lagayi: `public/img/own/verde-niac.png`, `Product.art` field, `drawFront()` cover-fit.
- Shelf cartons: settle hone par lid khulti hai, product image rise hoti hai, phir carton hide ho ke image card ke centre mein reh jati hai (`openCarton` + `solo` transition in `engine.js`).
- VerdeBliss bottle ingredient image lagayi: `public/img/own/verde-bottle.png` (transparent PNG), Niacinamide ke `img` field mein.
- Carton board/ink colours Niacinamide ke liye cream/green kiye.
- Kuch experiments kiye tha (flat image planes, rise art hide) jo user ke kehne par **revert** kar diye — ab hero original Dewly carton style mein hai.
- Repo `sherilwork/verde-bliss` par push kiya (Dewly project source, branch `main`).

## Kya chahiye / pending

- Baaki products ke liye real packaging artwork (front; ideally back/left/right/top bhi).
- Product names/details update karna (`products.ts`) taaki artwork aur text match karein.
- Results section ke liye per-product before/after photos.
- Brand decisions: footer copy, nav, colours, wordmark (`data/site.ts`).
- `public/img/own/real1.png` abhi unused hai (Minimalist tube) — use karna hai ya delete.
- Chaho to aur packaging art sides/top/back par bhi lagana.

## Asset sizes / constraints

- Carton: 4.6 × 11.2 × 4.6 cm, 120 px/cm → front/back/sides **552×1344**, top **552×552** (2× = 1104×2688 / 1104×1104).
- Front face ratio **0.4107**; isse milti artwork best hai warna cover-fit crop karti hai.
- Hosted base: `https://smartduke.studio/demo/dewly` (`BASE`).
- Local assets absolute path se (`/img/...`) lagte hain; `src()` leading `/` ko respect karta hai.

## Gotchas

- `engine.js` ka `FL` floater array 5 products maan ke likha hai (indices 0–4); product count badla to update karna.
- `nameSize()` sab product names ko longest name ke hisaab se fit karta hai.
- `RESULTS` mein har product `id` ki entry honi chahiye, warna results tab crash karta hai.
- Remote images cross-origin hain → `crossOrigin` ke bina canvas taint hota hai.
- Image generation is environment mein available nahi (credential error).
- Headless browser test software rendering se slow hai (4.5 fps); CSS transitions lag kar sakti hain, real GPU par smooth.
- `next dev` AGENTS.md ke Next.js blocks ko dobara likh sakta hai; unhe mat chhedo.

## Run

```bash
npm run dev    # http://localhost:3000
npm run build
```
