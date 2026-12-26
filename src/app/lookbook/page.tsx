"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const PLATES = [
  {
    src: "/images/hero-solis.jpg",
    title: "Plate 01 — Basalt Study",
    caption: "Monolith 04 · Matte Basalt / Dark Smoke",
    href: "/products/solis-monolith",
    aspect: "aspect-[16/10]",
    span: "md:col-span-12",
  },
  {
    src: "/images/lookbook-editorial.jpg",
    title: "Plate 02 — Travertine Shadow",
    caption: "Caldera Edition · Obsidian Satin",
    href: "/products/caldera-edition",
    aspect: "aspect-[3/4]",
    span: "md:col-span-6",
  },
  {
    src: "/images/product-aviator.jpg",
    title: "Plate 03 — Golden Ratio",
    caption: "Aurelia 01 · Champagne Gold Titanium",
    href: "/products/aurelia-01",
    aspect: "aspect-[3/4]",
    span: "md:col-span-6",
  },
  {
    src: "/images/craftsmanship-hinge.jpg",
    title: "Plate 04 — Five-Barrel Joinery",
    caption: "Sabae forged titanium core & Italian acetate",
    href: "/about",
    aspect: "aspect-[16/9]",
    span: "md:col-span-12",
  },
  {
    src: "/images/product-acetate.jpg",
    title: "Plate 05 — Dark Havana",
    caption: "Vesper Rectangular · 8mm Bio-Acetate",
    href: "/products/marcus-havana",
    aspect: "aspect-[3/4]",
    span: "md:col-span-4",
  },
  {
    src: "/images/product-titanium.jpg",
    title: "Plate 06 — Chamfered Steel",
    caption: "Kuro Octagon · Matte Obsidian Titanium",
    href: "/products/kuro-hex",
    aspect: "aspect-[3/4]",
    span: "md:col-span-4",
  },
  {
    src: "/images/product-shield.jpg",
    title: "Plate 07 — Horizon Shield",
    caption: "Meridian Shield · Bronze Mirror",
    href: "/products/meridian-shield",
    aspect: "aspect-[3/4]",
    span: "md:col-span-4",
  },
];

export default function LookbookPage() {
  return (
    <div className="bg-white pb-28 pt-32 text-[#1C1917] md:pt-40">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="mb-16 max-w-2xl">
          <p className="text-[13px] font-medium uppercase tracking-[0.28em] text-[#57534E]">
            Campaign Archive
          </p>
          <h1 className="mt-4 font-sans text-5xl font-light leading-[0.98] md:text-7xl">
            Season IV: <span className="italic text-[#bcad95]">Solitude</span>
          </h1>
          <p className="mt-5 text-[15px] leading-relaxed text-[#57534E]">
            A visual study on natural mineral stone, late-afternoon glare, and
            architectural silhouettes built to endure beyond seasonal trends.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-x-7 gap-y-16 md:grid-cols-12">
          {PLATES.map((plate, idx) => (
            <motion.div
              key={plate.title}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.8,
                delay: (idx % 3) * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={plate.span}
            >
              <Link href={plate.href} className="group block">
                <div
                  className={`relative w-full overflow-hidden bg-[#1e120a] ${plate.aspect}`}
                >
                  <Image
                    src={plate.src}
                    alt={plate.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 90vw"
                    className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                  />
                </div>
                <div className="mt-4 flex items-end justify-between border-b border-[#1C1917]/10 pb-4">
                  <div>
                    <h2 className="font-sans text-2xl font-light">
                      {plate.title}
                    </h2>
                    <p className="mt-1 text-[13px] uppercase tracking-[0.18em] text-[#57534E]">
                      {plate.caption}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#57534E] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
