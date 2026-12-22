/**
 * The bag: a small button that stays at the top once the hero has scrolled away (boxes fly
 * into it), and the side drawer it opens. The engine fills the list from src/data/products.ts.
 */
export function Cart() {
  return (
    <>
      <a className="bag-float" href="#bag" aria-label="Open bag">Bag <b>0</b></a>
      <aside className="cart empty" id="cart" aria-hidden="true">
        <div className="cart-shade" data-close />
        <div className="cart-panel" role="dialog" aria-label="Your bag" tabIndex={-1}>
          <div className="cart-head">
            <h3>Your bag<span id="cartN">0</span></h3>
            <button className="cart-x" type="button" data-close>Close</button>
          </div>
          <ul className="cart-list" id="cartList" />
          <p className="cart-empty">Your bag is empty. Pick a box and it lands here.</p>
          <div className="cart-foot">
            <div className="cart-row save" id="cartSave" hidden><span>Set of three</span><span id="cartSaveV" /></div>
            <div className="cart-row"><span>Subtotal</span><b id="cartSum">$0</b></div>
            <p className="cart-note">Free shipping over $60. Taxes worked out at checkout.</p>
            <button className="cart-go" type="button">Checkout</button>
          </div>
        </div>
      </aside>
    </>
  );
}
