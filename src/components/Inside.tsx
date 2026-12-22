/**
 * The pinned section where the carton turns over and its back label is read:
 * the engine keeps a carton on #turnAnchor and lights each fact as you scroll.
 */
export function Inside() {
  return (
    <section className="inside" id="inside">
      <div className="inside-sticky">
        <div className="inside-stage">
          <div className="anchor turn-anchor" id="turnAnchor" />
        </div>
        <div className="inside-copy">
          <p className="eyebrow">The back label</p>
          <h2>Read the back.</h2>
          <p className="lede">The full ingredient list, the dose and the batch date are printed on the box, big enough to read.</p>
          <ol className="facts" id="facts">
            <li><p><b>One active, properly dosed.</b> <span id="factActive" /></p></li>
            <li><p><b>pH 5.5.</b> Skin-balanced, never stripping.</p></li>
            <li><p><b>Short list.</b> No fragrance, no dyes, no filler.</p></li>
            <li><p><b>Made in Lisbon.</b> Small runs, dated by hand.</p></li>
            <li><p><b>Both parts recyclable.</b> FSC board, recycled glass.</p></li>
          </ol>
        </div>
      </div>
    </section>
  );
}
