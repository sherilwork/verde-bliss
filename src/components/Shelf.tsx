/**
 * One card per product. The cards themselves are written by the engine
 * (src/lib/dewly/engine.js) from src/data/products.ts into #cards.
 */
export function Shelf() {
  return (
    <section className="shelf" id="shelf">
      <div className="shelf-head">
        <h2>The five.</h2>
        <p>Five essentials, each doing one job. Pick the one your skin needs today.</p>
      </div>
      <div className="cards" id="cards" />
    </section>
  );
}
