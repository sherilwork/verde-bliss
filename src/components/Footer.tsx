import { PRODUCTS } from "@/data/products";
import { SITE } from "@/data/site";
import { NewsletterForm } from "./NewsletterForm";

/** The footer: the say line, the newsletter, the columns and the big wordmark. */
export function Footer() {
  const f = SITE.footer;
  return (
    <footer className="foot" id="foot">
      <div className="foot-top">
        <p className="foot-say">
          {f.say}
          <br />
          <span>{f.sub}</span>
        </p>
        <NewsletterForm label={f.news} ok={f.newsOk} />
      </div>
      <div className="foot-cols">
        <nav aria-label="Shop">
          <h4>Shop</h4>
          {PRODUCTS.map((p) => (
            <a key={p.id} href="#shelf">{p.full}</a>
          ))}
        </nav>
        {f.columns.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h4>{c.title}</h4>
            {c.links.map((l) => (
              <a key={l} href="#">{l}</a>
            ))}
          </nav>
        ))}
      </div>
      <p className="foot-mark" id="footMark">{SITE.brand}</p>
      <div className="foot-legal">
        <p>{f.legal}</p>
        <nav aria-label="Legal">
          {f.legalLinks.map((l) => (
            <a key={l} href="#">{l}</a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
