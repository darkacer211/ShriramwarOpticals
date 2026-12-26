import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { getCollections, getProducts } from "@/lib/shopify";

export const metadata: Metadata = {
  title: "All Sunglasses",
  description:
    "Explore the complete Shriramwar Opticals eyewear archive — sculpted bio-acetate, Japanese beta-titanium, aviators, and wraparound shields.",
};

export default async function CollectionsPage() {
  const [products, collections] = await Promise.all([
    getProducts({ first: 24 }),
    getCollections(12),
  ]);

  return (
    <div className="mx-auto max-w-[1440px] px-6 pb-28 pt-32 md:px-10 md:pt-40">
      <div className="mb-12 max-w-2xl">
        <p className="text-[13px] font-medium uppercase tracking-[0.28em] text-[#57534E]">
          The Archive
        </p>
        <h1 className="mt-3 font-sans text-5xl font-light leading-none md:text-7xl">
          All Sunglasses
        </h1>
        <p className="mt-5 text-[15px] leading-relaxed text-[#5a4634]">
          Every silhouette is fitted with polarized UV400 optics, milled in
          small batches, and shipped in a hand-stitched hard leather case.
        </p>
      </div>

      <Suspense fallback={<div className="py-12 text-xs uppercase tracking-[0.2em] text-[#57534E]">Loading catalog...</div>}>
        <CatalogBrowser
          products={products}
          collections={collections}
          activeHandle="all"
        />
      </Suspense>
    </div>
  );
}
