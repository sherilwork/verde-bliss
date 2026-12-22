import { SITE } from "@/data/site";
import { PRODUCTS } from "@/data/products";

/**
 * The opening: a carousel of cartons (drawn by src/lib/dewly/engine.js where #railAnchor is).
 * The centred carton opens and its ingredient rises out; the big name stands behind the cartons.
 */
export function Hero() {
  return (
    <section className="hero" id="hero">
      <div className="bg" />
      <div className="floaters" id="floaters" aria-hidden="true" />
      <div className="info">
        <h1 className="name" id="name" aria-live="polite" />
      </div>
      <div className="anchor rail-anchor" id="railAnchor" aria-hidden="true" />

      <header className="top">
        <a className="logo" href="#">{SITE.brand}</a>
        <nav className="links" aria-label="Main">
          {SITE.nav.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
        </nav>
        <a className="bag" href="#bag">Bag <b id="bagCount">0</b></a>
      </header>

      <div className="stage">
        <div className="steps">
          <span className="num"><span id="num">01</span><i>/</i>{String(PRODUCTS.length).padStart(2, "0")}</span>
          <button className="prev" id="prev" type="button" aria-label="Previous product">
            <svg viewBox="0 0 24 12" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M23 6H1M6 1 1 6l5 5" /></svg>
          </button>
          <button className="next" id="next" type="button" aria-label="Next product">
            <svg viewBox="0 0 24 12" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M1 6h22M18 1l5 5-5 5" /></svg>
          </button>
          <button className="auto" id="auto" type="button" aria-pressed="true"><span className="on">Pause</span><span className="off">Play</span></button>
        </div>
        <p className="kind" id="kind" />
        <div className="buy"><span id="heroPrice" /><button className="add-hero" id="heroAdd" type="button">Add to bag</button></div>
      </div>
    </section>
  );
}
