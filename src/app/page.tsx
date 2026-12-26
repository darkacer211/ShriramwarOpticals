import { CategoryShortcuts } from "@/components/home/CategoryShortcuts";
import { PromiseStrip } from "@/components/home/PromiseStrip";
import { ScrollVideoHero } from "@/components/home/ScrollVideoHero";
import { ServicesAndPassSection } from "@/components/home/ServicesAndPassSection";
import { TrendingCarousel } from "@/components/home/TrendingCarousel";
import { getBrands, getFrameShapes, getProducts } from "@/lib/shopify";

export default async function HomePage() {
  const [products, shapes, brands] = await Promise.all([
    getProducts({ first: 12 }),
    getFrameShapes(),
    getBrands(),
  ]);
  const bestsellers = products.filter((p) => p.isBestseller || p.isFeatured);

  return (
    <>
      <ScrollVideoHero />
      <div className="relative z-10 bg-white">
        {/* Seamless subtle fade anchored strictly above the white surface — zero seam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-full h-28 md:h-36"
          style={{
            background:
              "linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.5) 58%, #ffffff 100%)",
          }}
        />
        <CategoryShortcuts shapes={shapes} brands={brands} />
        <TrendingCarousel products={bestsellers.length ? bestsellers : products} />
        <ServicesAndPassSection />
        <PromiseStrip />
      </div>
    </>
  );
}
