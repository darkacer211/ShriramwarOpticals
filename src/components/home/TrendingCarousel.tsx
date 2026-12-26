"use client";

import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/shopify/types";
import { ProductCard } from "../ProductCard";

export function TrendingCarousel({ products }: { products: Product[] }) {
  const railRef = useRef<HTMLDivElement>(null);
  const posRef = useRef<number | null>(null);
  const targetScrollRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopWheelAnim = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    posRef.current = null;
    targetScrollRef.current = null;
  };

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;

    const tick = () => {
      const target = targetScrollRef.current;
      if (target === null) {
        rafRef.current = null;
        return;
      }

      const current = posRef.current ?? el.scrollLeft;
      const diff = target - current;

      if (Math.abs(diff) <= 1.5) {
        el.scrollLeft = target;
        stopWheelAnim();
        return;
      }

      // Track float position so browser integer scrollLeft rounding never stalls near 0 or maxScroll
      const next = current + diff * 0.22;
      posRef.current = next;
      el.scrollLeft = next;
      rafRef.current = requestAnimationFrame(tick);
    };

    const handleWheel = (e: WheelEvent) => {
      // Allow native horizontal trackpad swipes and pinch-zoom
      if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;

      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      if (maxScroll <= 2) return;

      const rawDelta =
        e.deltaMode === 1
          ? e.deltaY * 32
          : e.deltaMode === 2
          ? e.deltaY * window.innerHeight
          : e.deltaY;

      if (rawDelta === 0) return;

      const rect = el.getBoundingClientRect();
      const railCenter = rect.top + rect.height / 2;
      const viewCenter = window.innerHeight / 2;

      const currentTarget = targetScrollRef.current ?? el.scrollLeft;
      const atStart = currentTarget <= 1 || (targetScrollRef.current === null && el.scrollLeft <= 4);
      const atEnd =
        currentTarget >= maxScroll - 1 ||
        (targetScrollRef.current === null && el.scrollLeft >= maxScroll - 4);

      // Only hijack vertical scroll once the cards row reaches the middle of the viewport
      if (rawDelta > 0 && railCenter > viewCenter + 60) return;
      if (rawDelta < 0 && railCenter < viewCenter - 60) return;

      // Release immediately back to normal vertical page scroll at either end
      if (rawDelta < 0 && atStart) {
        if (el.scrollLeft !== 0) el.scrollLeft = 0;
        stopWheelAnim();
        return;
      }
      if (rawDelta > 0 && atEnd) {
        if (el.scrollLeft < maxScroll) el.scrollLeft = maxScroll;
        stopWheelAnim();
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      // Disable snap while wheel-scrolling so small mouse ticks advance smoothly
      el.style.scrollSnapType = "none";

      if (posRef.current === null) {
        posRef.current = el.scrollLeft;
      }

      const nextTarget = Math.max(
        0,
        Math.min(maxScroll, currentTarget + rawDelta * 1.15)
      );
      targetScrollRef.current = nextTarget;

      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    const handleTouchStart = () => {
      stopWheelAnim();
      el.style.scrollSnapType = "";
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    el.addEventListener("touchstart", handleTouchStart, { passive: true });

    return () => {
      stopWheelAnim();
      el.removeEventListener("wheel", handleWheel);
      el.removeEventListener("touchstart", handleTouchStart);
    };
  }, []);

  const scrollByAmount = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    stopWheelAnim();
    el.style.scrollSnapType = "";
    el.scrollBy({ left: dir * 380, behavior: "smooth" });
  };

  return (
    <section className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#57534E]">
              Most Loved
            </p>
            <h2 className="mt-2 font-sans font-serif text-4xl font-medium tracking-[-0.02em] text-[#1C1917] md:text-5xl">
              Trending & Bestsellers
            </h2>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              aria-label="Scroll left"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#1C1917]/25 text-[#1C1917] transition-colors hover:bg-[#1C1917] hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              aria-label="Scroll right"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#1C1917]/25 text-[#1C1917] transition-colors hover:bg-[#1C1917] hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={railRef}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product, idx) => (
            <div
              key={product.id}
              className="w-[80vw] shrink-0 snap-start sm:w-[46vw] lg:w-[30vw] xl:w-[27vw]"
            >
              <ProductCard product={product} index={idx} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
