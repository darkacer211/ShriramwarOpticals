import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import {
  getLensPricingConfig,
  getProductByHandle,
  getProducts,
} from "@/lib/shopify";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const product = await getProductByHandle(handle);
  if (!product) return { title: "Frame Not Found" };
  return {
    title: product.title,
    description: product.description,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const [product, allProducts, lensPricing] = await Promise.all([
    getProductByHandle(handle),
    getProducts({ first: 6 }),
    getLensPricingConfig(),
  ]);

  if (!product) notFound();

  const related = allProducts
    .filter((p) => p.handle !== product.handle)
    .slice(0, 3);

  return (
    <div className="pb-28">
      <ProductDetailClient product={product} lensPricing={lensPricing} />

      {/* Related Frames */}
      {related.length > 0 && (
        <section className="mx-auto mt-28 max-w-[1440px] border-t border-[#1C1917]/10 px-6 pt-20 md:px-10">
          <div className="mb-12">
            <p className="text-[13px] font-medium uppercase tracking-[0.26em] text-[#57534E]">
              Also From The Atelier
            </p>
            <h2 className="mt-2 font-sans text-4xl font-light md:text-5xl">
              You May Also Consider
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p, idx) => (
              <ProductCard key={p.id} product={p} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
