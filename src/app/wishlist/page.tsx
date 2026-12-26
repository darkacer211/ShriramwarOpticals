"use client";

import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/components/StoreProvider";
import { mockProducts } from "@/lib/shopify/mock-data";

export default function WishlistPage() {
  const { wishlistIds } = useStore();
  const savedProducts = mockProducts.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="mx-auto max-w-[1440px] px-6 pb-28 pt-36 md:px-10 md:pt-44">
      <div className="mb-12 border-b border-[#1C1917]/10 pb-8">
        <p className="text-[13px] font-medium uppercase tracking-[0.28em] text-[#57534E]">
          Saved Frames
        </p>
        <h1 className="mt-3 font-sans text-5xl font-light leading-none md:text-7xl">
          Your Wishlist ({savedProducts.length})
        </h1>
      </div>

      {savedProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-[#1C1917]/10 bg-[#f7f7f5] px-6 py-24 text-center">
          <Heart className="h-8 w-8 text-[#57534E]" strokeWidth={1.3} />
          <h2 className="mt-5 font-sans text-3xl font-light">
            No frames saved yet
          </h2>
          <p className="mt-2 max-w-sm text-sm text-[#5a4634]">
            Tap the heart icon on any sunglasses, eyeglasses, or screen frame to
            compare favorites side by side.
          </p>
          <Link
            href="/collections"
            className="mt-8 inline-flex items-center gap-2 bg-[#1C1917] px-7 py-3.5 text-[13px] font-medium uppercase tracking-[0.2em] text-white hover:bg-[#4b3625]"
          >
            Browse Collection
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {savedProducts.map((product, idx) => (
            <ProductCard key={product.id} product={product} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
