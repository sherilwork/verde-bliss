/**
 * Dewly, the home page. Reorder or remove the parts here.
 * The products are in src/data/products.ts, the menu and footer words in src/data/site.ts.
 */
import { Hero } from "@/components/Hero";
import { Inside } from "@/components/Inside";
import { Shelf } from "@/components/Shelf";
import { Results } from "@/components/Results";
import { Routine } from "@/components/Routine";
import { Footer } from "@/components/Footer";
import { Cart } from "@/components/Cart";
import { Motion } from "@/components/Motion";

export default function Page() {
  return (
    <>
      {/* one 3D canvas for the whole page; cartons stand where the page's anchor boxes say */}
      <canvas id="gl" aria-hidden="true" />
      <main>
        <Hero />
        <Inside />
        <Shelf />
        <Results />
        <Routine />
        <Footer />
      </main>
      <Cart />
      <Motion />
    </>
  );
}
