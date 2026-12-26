"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const CATEGORIES = [
  {
    title: "Sunglasses",
    subtitle: "Polarized UV400",
    href: "/collections/sunglasses",
    image: "/images/product-acetate.jpg",
  },
  {
    title: "Eyeglasses",
    subtitle: "Prescription Ready",
    href: "/collections/eyeglasses",
    image: "/images/product-titanium.jpg",
  },
  {
    title: "Screen (BLU)",
    subtitle: "Blue-Light Filter",
    href: "/collections/screen",
    image: "/images/hero-solis.jpg",
  },
];

function ShapeIcon({ name }: { name: string }) {
  const n = name.toLowerCase();
  if (n.includes("aviator")) {
    return (
      <svg viewBox="0 0 64 26" className="h-6 w-14" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M6 9 Q6 5 16 5 Q28 5 28 11 Q28 21 17 22 Q6 22 6 9 Z" />
        <path d="M36 11 Q36 5 48 5 Q58 5 58 9 Q58 22 47 22 Q36 21 36 11 Z" />
        <path d="M27 7 Q32 4 37 7" />
      </svg>
    );
  }
  if (n.includes("square")) {
    return (
      <svg viewBox="0 0 64 26" className="h-6 w-14" fill="none" stroke="currentColor" strokeWidth="1.4">
        <rect x="7" y="4" width="20" height="18" rx="2.5" />
        <rect x="37" y="4" width="20" height="18" rx="2.5" />
        <path d="M27 10 Q32 7 37 10" />
      </svg>
    );
  }
  if (n.includes("geometric")) {
    return (
      <svg viewBox="0 0 64 26" className="h-6 w-14" fill="none" stroke="currentColor" strokeWidth="1.4">
        <polygon points="10,6 24,6 28,13 24,20 10,20 6,13" />
        <polygon points="40,6 54,6 58,13 54,20 40,20 36,13" />
        <line x1="28" y1="11" x2="36" y2="11" />
      </svg>
    );
  }
  if (n.includes("cat")) {
    return (
      <svg viewBox="0 0 64 26" className="h-6 w-14" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M4 6 L28 9 Q28 21 16 21 Q6 20 4 6 Z" />
        <path d="M60 6 L36 9 Q36 21 48 21 Q58 20 60 6 Z" />
        <path d="M28 11 Q32 8 36 11" />
      </svg>
    );
  }
  if (n.includes("round")) {
    return (
      <svg viewBox="0 0 64 26" className="h-6 w-14" fill="none" stroke="currentColor" strokeWidth="1.4">
        <circle cx="17" cy="13" r="9" />
        <circle cx="47" cy="13" r="9" />
        <path d="M26 11 Q32 7 38 11" />
      </svg>
    );
  }
  if (n.includes("shield")) {
    return (
      <svg viewBox="0 0 64 26" className="h-6 w-14" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M6 6 L58 6 L56 17 Q46 22 36 18 L32 14 L28 18 Q18 22 8 17 Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 26" className="h-6 w-14" fill="none" stroke="currentColor" strokeWidth="1.4">
      <rect x="6" y="6" width="22" height="14" rx="3" />
      <rect x="36" y="6" width="22" height="14" rx="3" />
      <path d="M28 11 Q32 8 36 11" />
    </svg>
  );
}

export function CategoryShortcuts({
  shapes = [
    "Aviator",
    "Rectangular",
    "Square",
    "Geometric",
    "Cat-Eye",
    "Round",
    "Shield",
  ],
  brands = [],
}: {
  shapes?: string[];
  brands?: string[];
}) {
  return (
    <section className="mx-auto max-w-[1440px] px-6 pb-20 pt-8 md:px-10 md:pb-24 md:pt-10">
      <div className="mb-10 flex items-end justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#57534E]">
            Categories
          </p>
          <h2 className="mt-2 font-serif text-4xl font-medium tracking-[-0.02em] text-[#1C1917] md:text-5xl">
            Every lens for every light.
          </h2>
        </div>
        <Link
          href="/collections"
          className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1C1917] underline underline-offset-4 hover:text-[#57534E]"
        >
          View All
        </Link>
      </div>

      {/* 3 clean categories (Contacts removed) */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {CATEGORIES.map((cat, idx) => (
          <motion.div
            key={cat.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: idx * 0.05 }}
          >
            <Link
              href={cat.href}
              className="group relative block aspect-[4/3] overflow-hidden bg-[#f7f7f5] sm:aspect-[4/5]"
            >
              <Image
                src={cat.image}
                alt={cat.title}
                fill
                sizes="(max-width: 640px) 100vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/78 via-[#1C1917]/15 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/85">
                    {cat.subtitle}
                  </p>
                  <h3 className="mt-1 font-serif text-3xl font-medium tracking-[-0.02em]">
                    {cat.title}
                  </h3>
                </div>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Shopify-controlled Frame Shape Browser */}
      <div className="mt-12 border-y border-[#1C1917]/10 py-7">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#57534E]">
            Browse by Frame Shape
          </span>
          <Link
            href="/collections"
            className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1C1917] underline underline-offset-4 hover:text-[#57534E]"
          >
            All Shapes
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-7">
          {shapes.map((shape) => (
            <Link
              key={shape}
              href={`/collections?shape=${encodeURIComponent(shape)}`}
              className="group flex flex-col items-center gap-2 py-3 text-[#1C1917]/80 transition-colors hover:bg-[#f7f7f5] hover:text-[#1C1917]"
            >
              <span className="transition-transform duration-300 group-hover:-translate-y-0.5">
                <ShapeIcon name={shape} />
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                {shape}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Multi-Brand Filter Strip (Shopify vendor controlled) */}
      {brands.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <span className="mr-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E]">
            Shop By Brand
          </span>
          {brands.map((brand) => (
            <Link
              key={brand}
              href={`/collections?brand=${encodeURIComponent(brand)}`}
              className="border border-[#1C1917]/15 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.13em] text-[#1C1917] transition-colors hover:border-[#1C1917] hover:bg-[#1C1917] hover:text-white"
            >
              {brand}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
