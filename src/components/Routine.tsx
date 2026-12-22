import { SITE } from "@/data/site";

/**
 * Pick three products: the choices and the set's three slots are filled by
 * src/lib/dewly/engine.js from src/data/products.ts.
 */
export function Routine() {
  return (
    <section className="routine" id="routine">
      <div className="routine-copy">
        <p className="eyebrow">Sets</p>
        <h2>Any three, {SITE.setDiscount}.</h2>
        <div className="picks" id="picks" role="group" aria-label="Pick three products" />
        <div className="routine-buy">
          <button className="add-set" id="addSet" type="button" disabled>Pick three</button>
          <span className="count" id="setCount">0 of 3</span>
        </div>
      </div>
      <div className="set" aria-label="Your routine">
        <div className="glow" />
        <div className="slots">
          {[0, 1, 2].map((k) => (
            <div className="slot" key={k}>
              <div className="anchor" />
              <button type="button" className="x" aria-label="Remove">×</button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
