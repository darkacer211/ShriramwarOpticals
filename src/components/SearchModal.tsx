"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Search, X } from "lucide-react";
import { formatMoney } from "@/lib/format";
import type { Product } from "@/lib/shopify/types";
import { useCart } from "./CartProvider";

export function SearchModal({ brands = [] }: { brands?: string[] }) {
  const { isSearchOpen, closeSearch } = useCart();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = [
    ...brands.slice(0, 5),
    "Aviator",
    "BLU",
    "Polarized",
  ];

  const handleClose = () => {
    setQuery("");
    setResults([]);
    closeSearch();
  };

  useEffect(() => {
    if (!isSearchOpen) return;
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 100);
    return () => clearTimeout(focusTimer);
  }, [isSearchOpen]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = (await res.json()) as { products: Product[] };
          setResults(data.products || []);
        }
      } catch {
        // aborted
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-[65] bg-[#1C1917]/65 backdrop-blur-md"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search brands and eyewear"
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-0 z-[66] max-h-[85vh] overflow-y-auto border-b border-[#1C1917]/15 bg-white px-6 py-8 text-[#1C1917] shadow-2xl md:px-10"
          >
            <div className="mx-auto max-w-4xl">
              <div className="flex items-center gap-4 border-b border-[#1C1917]/25 pb-4">
                <Search className="h-5 w-5 text-[#57534E]" strokeWidth={1.6} />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => {
                    const val = e.target.value;
                    setQuery(val);
                    if (!val.trim()) setResults([]);
                  }}
                  placeholder="Search by brand (Ray-Ban, Oakley...), frame shape, or style..."
                  className="w-full bg-transparent font-serif text-2xl font-normal tracking-[-0.02em] outline-none placeholder:text-[#57534E]/60 md:text-3xl"
                />
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close search"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#1C1917]/20 hover:bg-[#1C1917] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {!query.trim() ? (
                <div className="mt-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E]">
                    Popular Brands & Styles
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {suggestions.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="border border-[#1C1917]/15 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-[#1C1917] transition-colors hover:border-[#1C1917] hover:bg-[#1C1917] hover:text-white"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-8">
                  {loading ? (
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E]">
                      Searching eyewear...
                    </p>
                  ) : results.length === 0 ? (
                    <p className="font-serif text-2xl text-[#57534E]">
                      No frames or brands matched &ldquo;{query}&rdquo;.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
                      {results.map((product) => (
                        <Link
                          key={product.id}
                          href={`/products/${product.handle}`}
                          onClick={handleClose}
                          className="group flex flex-col gap-3"
                        >
                          <div className="relative aspect-[3/4] overflow-hidden bg-[#f7f7f5]">
                            <Image
                              src={product.featuredImage.url}
                              alt={product.title}
                              fill
                              sizes="(max-width: 768px) 100vw, 33vw"
                              className="object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                          </div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#57534E]">
                                {product.vendor}
                              </p>
                              <h3 className="font-serif text-xl font-medium tracking-[-0.02em] text-[#1C1917] group-hover:underline">
                                {product.title}
                              </h3>
                            </div>
                            <span className="flex items-center gap-1 text-sm font-medium text-[#1C1917]">
                              {formatMoney(product.priceRange.minVariantPrice)}
                              <ArrowUpRight className="h-3.5 w-3.5 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
