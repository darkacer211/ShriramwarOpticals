"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Collection } from "@/lib/shopify/types";

export function HorizontalCollections({
  collections,
}: {
  collections: Collection[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-52%"]);

  return (
    <section
      ref={sectionRef}
      className="relative bg-white text-[#1C1917]"
    >
      {/* Desktop horizontal scroll rail */}
      <div className="hidden lg:block lg:h-[220vh]">
        <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
          <div className="mx-auto flex w-full max-w-[1440px] items-end justify-between px-10 pb-10">
            <div>
              <p className="text-[13px] font-medium uppercase tracking-[0.26em] text-[#57534E]">
                Curated Families
              </p>
              <h2 className="mt-3 font-sans text-5xl font-light leading-none md:text-6xl">
                Explore by Silhouette
              </h2>
            </div>
            <Link
              href="/collections"
              className="group inline-flex items-center gap-2 border-b border-[#1C1917] pb-1.5 text-[13px] font-medium uppercase tracking-[0.22em] transition-colors hover:border-[#57534E] hover:text-[#57534E]"
            >
              View All Frames
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <motion.div
            style={{ x }}
            className="flex gap-8 pl-10 pr-24 will-change-transform"
          >
            {collections.map((col, idx) => (
              <Link
                key={col.id}
                href={`/collections/${col.handle}`}
                className="group relative flex w-[34vw] max-w-[460px] shrink-0 flex-col"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-[#f5f4f1]">
                  <Image
                    src={col.image.url}
                    alt={col.image.altText || col.title}
                    fill
                    sizes="35vw"
                    className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/60 via-transparent to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white">
                    <div>
                      <p className="text-[12px] uppercase tracking-[0.24em] text-[#bcad95]">
                        {col.eyebrow || `0${idx + 1}`}
                      </p>
                      <h3 className="mt-1 font-sans text-3xl font-light">
                        {col.title}
                      </h3>
                    </div>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/40 transition-colors group-hover:border-[#a59379] group-hover:bg-[#a59379] group-hover:text-[#1C1917]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#57534E]">
                  {col.description}
                </p>
              </Link>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Mobile horizontal swipe rail */}
      <div className="py-20 lg:hidden">
        <div className="px-6 pb-8">
          <p className="text-[13px] font-medium uppercase tracking-[0.26em] text-[#57534E]">
            Curated Families
          </p>
          <h2 className="mt-2 font-sans text-4xl font-light">
            Explore by Silhouette
          </h2>
        </div>

        <div className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4">
          {collections.map((col, idx) => (
            <Link
              key={col.id}
              href={`/collections/${col.handle}`}
              className="group w-[78vw] max-w-xs shrink-0 snap-start"
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-[#f5f4f1]">
                <Image
                  src={col.image.url}
                  alt={col.image.altText || col.title}
                  fill
                  sizes="80vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/60 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <p className="text-[12px] uppercase tracking-[0.22em] text-[#bcad95]">
                    {col.eyebrow || `0${idx + 1}`}
                  </p>
                  <h3 className="mt-1 font-sans text-2xl">{col.title}</h3>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
