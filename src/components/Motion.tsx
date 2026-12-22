"use client";

/**
 * Starts the motion once the page is in the browser (src/lib/dewly/engine.js),
 * with the products and the page's own font, so the carton print matches the page.
 */
import { useEffect } from "react";
import { PRODUCTS, RESULTS } from "@/data/products";
import { asset } from "@/lib/asset";
import { bootDewly } from "@/lib/dewly/engine";

export function Motion() {
  useEffect(() => {
    const font = getComputedStyle(document.documentElement).getPropertyValue("--font-face").trim();
    bootDewly({ products: PRODUCTS, results: RESULTS, base: asset("/"), font });
  }, []);
  return null;
}
