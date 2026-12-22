import type { CSSProperties } from "react";

/**
 * Before / after, one pair per product. The tabs and the two photos are
 * written by src/lib/dewly/results.js from src/data/products.ts.
 */
export function Results() {
  return (
    <section className="results" id="results">
      <div className="res-copy">
        <p className="eyebrow">Results</p>
        <h2>Six weeks, no filter.</h2>
        <p className="lede">One lamp, one lens, no retouching. Drag the divider to compare day one with week six.</p>
        <div className="res-tabs" id="resTabs" role="tablist" aria-label="Choose a product" />
        <dl className="res-stat">
          <dt id="resStatK" />
          <dd id="resStatV" />
        </dl>
      </div>
      <figure className="compare" id="compare" style={{ "--cut": "50%" } as CSSProperties}>
        <div className="ph after" id="resAfter"><img alt="" /><span className="miss" /></div>
        <div className="ph before" id="resBefore"><img alt="" /><span className="miss" /></div>
        <span className="tag l">Day 1</span>
        <span className="tag r">Week 6</span>
        <div className="handle" aria-hidden="true"><i /></div>
        <input className="range" id="resRange" type="range" min="0" max="100" defaultValue="50" aria-label="Compare before and after" />
        <figcaption id="resCap" />
      </figure>
    </section>
  );
}
