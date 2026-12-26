"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import type { Collection, Product } from "@/lib/shopify/types";
import { ProductCard } from "./ProductCard";

type SortKey = "featured" | "price-asc" | "price-desc" | "rating" | "title";

export function CatalogBrowser({
  products,
  collections,
  activeHandle = "all",
}: {
  products: Product[];
  collections: Collection[];
  activeHandle?: string;
}) {
  const searchParams = useSearchParams();
  const initialShape = searchParams.get("shape") || "All";
  const initialAudience = searchParams.get("audience") || "All";
  const initialBrand = searchParams.get("brand") || "All";

  const [selectedShape, setSelectedShape] = useState<string>(initialShape);
  const [selectedBrand, setSelectedBrand] = useState<string>(initialBrand);
  const [selectedAudience, setSelectedAudience] =
    useState<string>(initialAudience);
  const [selectedFit, setSelectedFit] = useState<string>("All");
  const [sortBy, setSortBy] = useState<SortKey>("featured");

  const shapes = useMemo(() => {
    const set = new Set<string>(["All"]);
    for (const p of products) {
      if (p.specs.shape) set.add(p.specs.shape);
    }
    return Array.from(set);
  }, [products]);

  const brands = useMemo(() => {
    const set = new Set<string>(["All"]);
    for (const p of products) {
      if (p.vendor) set.add(p.vendor);
    }
    return Array.from(set);
  }, [products]);

  const filtered = useMemo(() => {
    const list = products.filter((p) => {
      if (selectedShape !== "All" && p.specs.shape !== selectedShape)
        return false;
      if (
        selectedBrand !== "All" &&
        p.vendor.toLowerCase() !== selectedBrand.toLowerCase()
      )
        return false;
      if (
        selectedAudience !== "All" &&
        !p.audience.includes(selectedAudience as "Men" | "Women" | "Kids" | "Unisex")
      )
        return false;
      if (selectedFit !== "All" && p.specs.fit !== selectedFit) return false;
      return true;
    });

    switch (sortBy) {
      case "price-asc":
        list.sort(
          (a, b) =>
            Number(a.priceRange.minVariantPrice.amount) -
            Number(b.priceRange.minVariantPrice.amount)
        );
        break;
      case "price-desc":
        list.sort(
          (a, b) =>
            Number(b.priceRange.minVariantPrice.amount) -
            Number(a.priceRange.minVariantPrice.amount)
        );
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      case "title":
        list.sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        break;
    }
    return list;
  }, [products, selectedShape, selectedBrand, selectedAudience, selectedFit, sortBy]);

  return (
    <div>
      {/* Collection Switcher Tabs */}
      <div className="flex flex-wrap items-center gap-2.5 border-b border-[#1C1917]/10 pb-6">
        <Link
          href="/collections"
          className={`px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
            activeHandle === "all"
              ? "bg-[#1C1917] text-white"
              : "border border-[#1C1917]/15 text-[#1C1917] hover:border-[#1C1917]"
          }`}
        >
          All Eyewear
        </Link>
        {collections.map((col) => (
          <Link
            key={col.id}
            href={`/collections/${col.handle}`}
            className={`px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
              activeHandle === col.handle
                ? "bg-[#1C1917] text-white"
                : "border border-[#1C1917]/15 text-[#1C1917] hover:border-[#1C1917]"
            }`}
          >
            {col.title}
          </Link>
        ))}
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col gap-4 border-b border-[#1C1917]/10 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Shape
            </span>
            {shapes.map((shape) => (
              <button
                key={shape}
                type="button"
                onClick={() => setSelectedShape(shape)}
                className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                  selectedShape === shape
                    ? "bg-[#1C1917] text-white"
                    : "bg-[#f7f7f5] text-[#57534E] hover:bg-[#efefec] hover:text-[#1C1917]"
                }`}
              >
                {shape}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E]">
              {filtered.length} {filtered.length === 1 ? "Frame" : "Frames"}
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort products"
              className="border border-[#1C1917]/20 bg-white px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1C1917] outline-none focus:border-[#1C1917]"
            >
              <option value="featured">Featured</option>
              <option value="rating">Highest Rated</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="title">Alphabetical</option>
            </select>
          </div>
        </div>

        {/* Brand (Shopify vendor), Audience & Fit filters */}
        <div className="flex flex-wrap items-center gap-6 text-[11px] font-semibold uppercase tracking-[0.13em]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[#57534E]">Brand:</span>
            {brands.map((brand) => (
              <button
                key={brand}
                type="button"
                onClick={() => setSelectedBrand(brand)}
                className={`border px-2.5 py-1 transition-colors ${
                  selectedBrand === brand
                    ? "border-[#1C1917] bg-[#1C1917] text-white"
                    : "border-[#1C1917]/15 text-[#57534E] hover:border-[#1C1917] hover:text-[#1C1917]"
                }`}
              >
                {brand}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[#57534E]">For:</span>
            {["All", "Men", "Women", "Kids"].map((aud) => (
              <button
                key={aud}
                type="button"
                onClick={() => setSelectedAudience(aud)}
                className={`border px-2.5 py-1 ${
                  selectedAudience === aud
                    ? "border-[#1C1917] bg-[#1C1917] text-white"
                    : "border-[#1C1917]/15 text-[#57534E] hover:border-[#1C1917]"
                }`}
              >
                {aud}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[#57534E]">Fit:</span>
            {["All", "Narrow", "Medium", "Wide"].map((fit) => (
              <button
                key={fit}
                type="button"
                onClick={() => setSelectedFit(fit)}
                className={`border px-2.5 py-1 ${
                  selectedFit === fit
                    ? "border-[#1C1917] bg-[#1C1917] text-white"
                    : "border-[#1C1917]/15 text-[#57534E] hover:border-[#1C1917]"
                }`}
              >
                {fit}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="mt-8 border border-[#1C1917]/10 bg-[#f7f7f5] px-6 py-20 text-center">
          <p className="font-serif text-3xl font-medium text-[#1C1917]">
            No frames match those filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedShape("All");
              setSelectedBrand("All");
              setSelectedAudience("All");
              setSelectedFit("All");
            }}
            className="mt-6 border border-[#1C1917] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1C1917] hover:bg-[#1C1917] hover:text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product, idx) => (
            <ProductCard key={product.id} product={product} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
