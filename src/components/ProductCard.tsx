"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { Heart, Plus, Star } from "lucide-react";
import { formatMoney } from "@/lib/format";
import type { Product } from "@/lib/shopify/types";
import { useCart } from "./CartProvider";
import { useStore } from "./StoreProvider";

export function ProductCard({
  product,
  index = 0,
}: {
  product: Product;
  index?: number;
}) {
  const { addItem, isPending } = useCart();
  const { isWishlisted, toggleWishlist } = useStore();
  const [activeIdx, setActiveIdx] = useState(0);

  const activeVariant = product.variants[activeIdx] || product.variants[0];
  const displayImage = activeVariant?.image?.url || product.featuredImage.url;
  const price = activeVariant?.price || product.priceRange.minVariantPrice;
  const compareAt = activeVariant?.compareAtPrice;
  const saved = isWishlisted(product.id);

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.65,
        delay: Math.min(index * 0.06, 0.28),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group flex flex-col"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-[#f7f7f5]">
        <Link href={`/products/${product.handle}`} className="block h-full w-full">
          <Image
            src={displayImage}
            alt={product.featuredImage.altText || product.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-3.5 top-3.5 flex flex-wrap items-center gap-1.5">
          {product.isNew && (
            <span className="bg-[#1C1917] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
              New
            </span>
          )}
          {compareAt && Number(compareAt.amount) > Number(price.amount) && (
            <span className="bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1C1917]">
              Offer
            </span>
          )}
          <span className="bg-white/90 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1C1917] backdrop-blur-sm">
            {product.specs.fit}
          </span>
        </div>

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          className={`absolute right-3.5 top-3.5 inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-sm transition-colors ${
            saved
              ? "bg-[#1C1917] text-white"
              : "bg-white/90 text-[#1C1917] hover:bg-[#1C1917] hover:text-white"
          }`}
        >
          <Heart className="h-3.5 w-3.5" fill={saved ? "currentColor" : "none"} />
        </button>

        {/* Quick Add — always visible on mobile (no hover), reveals smoothly on desktop hover */}
        <button
          type="button"
          disabled={isPending || !activeVariant?.availableForSale}
          onClick={() => activeVariant && addItem(activeVariant.id, 1)}
          className="absolute bottom-3 left-3 right-3 flex items-center justify-center gap-1.5 bg-[#1C1917]/95 py-2.5 text-[11px] font-semibold uppercase tracking-[0.13em] text-white backdrop-blur-md transition-all duration-300 hover:bg-[#3a332d] disabled:opacity-50 sm:bottom-3.5 sm:left-3.5 sm:right-3.5 sm:py-3 lg:translate-y-3 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100"
        >
          <Plus className="h-3.5 w-3.5" />
          Add to Bag · {formatMoney(price)}
        </button>
      </div>

      {/* Product Meta */}
      <div className="mt-4 flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E]">
              {product.vendor}
            </p>
            <Link
              href={`/products/${product.handle}`}
              className="mt-0.5 block font-serif text-[24px] font-medium leading-tight tracking-[-0.02em] text-[#1C1917] transition-colors hover:text-[#57534E]"
            >
              {product.title}
            </Link>
          </div>
          <div className="text-right">
            <span className="text-sm font-semibold text-[#1C1917]">
              {formatMoney(price)}
            </span>
            {compareAt && Number(compareAt.amount) > Number(price.amount) && (
              <span className="block text-xs text-[#57534E] line-through">
                {formatMoney(compareAt)}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between pt-0.5 text-xs text-[#57534E]">
          <span className="inline-flex items-center gap-1">
            <Star className="h-3 w-3 fill-[#1C1917] text-[#1C1917]" />
            <strong className="font-semibold text-[#1C1917]">
              {product.rating.toFixed(1)}
            </strong>
            <span>({product.reviewCount})</span>
          </span>
          <span className="text-[11px] tracking-[0.08em]">
            {product.specs.dimensions}
          </span>
        </div>

        {product.variants.length > 1 && (
          <div className="flex items-center gap-2 pt-1">
            {product.variants.map((variant, idx) => (
              <button
                key={variant.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                title={variant.title}
                aria-label={`Select ${variant.title}`}
                className={`relative h-3.5 w-3.5 rounded-full border transition-transform ${
                  idx === activeIdx
                    ? "scale-110 border-[#1C1917] ring-1 ring-[#1C1917] ring-offset-2 ring-offset-white"
                    : "border-[#1C1917]/25 hover:scale-110"
                }`}
                style={{
                  background: variant.lensTintHex
                    ? `linear-gradient(135deg, ${variant.swatchHex || "#1C1917"} 50%, ${variant.lensTintHex} 50%)`
                    : variant.swatchHex || "#1C1917",
                }}
              />
            ))}
            <span className="ml-1 truncate text-xs text-[#57534E]">
              {activeVariant?.title}
            </span>
          </div>
        )}
      </div>
    </motion.article>
  );
}
