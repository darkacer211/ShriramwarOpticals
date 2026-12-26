import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { getCollectionProducts, getCollections } from "@/lib/shopify";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const { collection } = await getCollectionProducts(handle);
  if (!collection) return { title: "Collection Not Found" };
  return {
    title: collection.title,
    description: collection.description,
  };
}

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const [{ collection, products }, collections] = await Promise.all([
    getCollectionProducts(handle),
    getCollections(12),
  ]);

  if (!collection) notFound();

  return (
    <div className="mx-auto max-w-[1440px] px-6 pb-28 pt-32 md:px-10 md:pt-40">
      <div className="mb-12 max-w-2xl">
        <p className="text-[13px] font-medium uppercase tracking-[0.28em] text-[#57534E]">
          {collection.eyebrow || "Curated Collection"}
        </p>
        <h1 className="mt-3 font-sans text-5xl font-light leading-none md:text-7xl">
          {collection.title}
        </h1>
        <p className="mt-5 text-[15px] leading-relaxed text-[#5a4634]">
          {collection.description}
        </p>
      </div>

      <Suspense fallback={<div className="py-12 text-xs uppercase tracking-[0.2em] text-[#57534E]">Loading collection...</div>}>
        <CatalogBrowser
          products={products}
          collections={collections}
          activeHandle={handle}
        />
      </Suspense>
    </div>
  );
}
