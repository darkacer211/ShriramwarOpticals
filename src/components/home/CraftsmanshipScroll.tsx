"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";

const CHAPTERS = [
  {
    number: "01",
    label: "Raw Material",
    title: "8mm Italian Bio-Acetate",
    copy: "Plant-derived cellulose slabs are seasoned for months before CNC milling, then tumbled for 72 hours in natural beechwood chips and olive-stone grit for a mirror sheen without synthetic lacquer.",
  },
  {
    number: "02",
    label: "Architecture",
    title: "Five-Barrel Titanium Hinges",
    copy: "Custom-engineered wire cores lock into five-barrel brushed gold Japanese titanium joints—delivering calibrated tension and silent closure across decades of daily wear.",
  },
  {
    number: "03",
    label: "Optics",
    title: "Polarized Mineral Glass",
    copy: "Ground to optical-grade precision with inner anti-reflective coating, hydrophobic seal, and full UV400 filtration that cuts horizontal glare while preserving true natural warmth.",
  },
];

export function CraftsmanshipScroll() {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const imgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.14, 1.04, 1.12]);
  const imgX = useTransform(scrollYProgress, [0, 1], ["-2%", "2%"]);

  const ch1Opacity = useTransform(scrollYProgress, [0, 0.25, 0.36], [1, 1, 0]);
  const ch1Y = useTransform(scrollYProgress, [0, 0.25, 0.36], [0, 0, -28]);

  const ch2Opacity = useTransform(scrollYProgress, [0.3, 0.44, 0.62, 0.72], [0, 1, 1, 0]);
  const ch2Y = useTransform(scrollYProgress, [0.3, 0.44, 0.62, 0.72], [28, 0, 0, -28]);

  const ch3Opacity = useTransform(scrollYProgress, [0.66, 0.8, 1], [0, 1, 1]);
  const ch3Y = useTransform(scrollYProgress, [0.66, 0.8, 1], [28, 0, 0]);

  const barScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      ref={containerRef}
      className="relative bg-[#1C1917] text-white"
    >
      {/* Desktop pinned scroll storytelling */}
      <div className="hidden lg:block lg:h-[260vh]">
        <div className="sticky top-0 flex h-screen w-full items-center overflow-hidden">
          {/* Background macro photography */}
          <motion.div
            style={{ scale: imgScale, x: imgX }}
            className="absolute inset-0 will-change-transform"
          >
            <Image
              src="/images/craftsmanship-hinge.jpg"
              alt="Macro detail of hand-polished tortoiseshell acetate temple and five-barrel titanium hinge"
              fill
              sizes="100vw"
              className="object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1C1917]/92 via-[#1C1917]/60 to-[#1C1917]/30" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917] via-transparent to-[#1C1917]/60" />
          </motion.div>

          <div className="relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-12 items-center gap-10 px-10">
            <div className="col-span-6">
              <p className="text-[13px] font-medium uppercase tracking-[0.28em] text-[#a59379]">
                Atelier Anatomy — Scroll Study
              </p>

              <div className="relative mt-8 min-h-[260px]">
                {/* Chapter 1 */}
                <motion.div
                  style={{ opacity: ch1Opacity, y: ch1Y }}
                  className="absolute inset-0"
                >
                  <span className="font-sans text-xl text-[#a59379]">
                    {CHAPTERS[0].number} — {CHAPTERS[0].label}
                  </span>
                  <h2 className="mt-3 font-sans text-6xl font-light leading-[1.02]">
                    {CHAPTERS[0].title}
                  </h2>
                  <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-[#dfd5c4]">
                    {CHAPTERS[0].copy}
                  </p>
                </motion.div>

                {/* Chapter 2 */}
                <motion.div
                  style={{ opacity: ch2Opacity, y: ch2Y }}
                  className="absolute inset-0"
                >
                  <span className="font-sans text-xl text-[#a59379]">
                    {CHAPTERS[1].number} — {CHAPTERS[1].label}
                  </span>
                  <h2 className="mt-3 font-sans text-6xl font-light leading-[1.02]">
                    {CHAPTERS[1].title}
                  </h2>
                  <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-[#dfd5c4]">
                    {CHAPTERS[1].copy}
                  </p>
                </motion.div>

                {/* Chapter 3 */}
                <motion.div
                  style={{ opacity: ch3Opacity, y: ch3Y }}
                  className="absolute inset-0"
                >
                  <span className="font-sans text-xl text-[#a59379]">
                    {CHAPTERS[2].number} — {CHAPTERS[2].label}
                  </span>
                  <h2 className="mt-3 font-sans text-6xl font-light leading-[1.02]">
                    {CHAPTERS[2].title}
                  </h2>
                  <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-[#dfd5c4]">
                    {CHAPTERS[2].copy}
                  </p>
                  <Link
                    href="/about"
                    className="mt-7 inline-flex items-center gap-2 border-b border-[#a59379] pb-1.5 text-[13px] font-medium uppercase tracking-[0.22em] text-[#a59379] hover:text-white"
                  >
                    Read Full Optical Spec
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </motion.div>
              </div>

              {/* Chapter scrub bar */}
              <div className="mt-10 max-w-md">
                <div className="h-px w-full bg-white/15">
                  <motion.div
                    style={{ scaleX: barScale }}
                    className="h-full origin-left bg-[#a59379]"
                  />
                </div>
                <div className="mt-3 flex justify-between text-[12px] uppercase tracking-[0.22em] text-[#9d8c75]">
                  <span>01 Acetate</span>
                  <span>02 Hinge</span>
                  <span>03 Optics</span>
                </div>
              </div>
            </div>

            {/* Right metric column */}
            <div className="col-span-4 col-start-9 grid grid-cols-1 gap-6">
              {[
                { stat: "72 hr", label: "Beechwood tumble polish" },
                { stat: "16 g", label: "Lightest titanium silhouette" },
                { stat: "UV400", label: "Full UVA & UVB lens block" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="border-l border-[#a59379]/40 pl-6 backdrop-blur-[2px]"
                >
                  <p className="font-sans text-5xl font-light text-white">
                    {item.stat}
                  </p>
                  <p className="mt-1 text-[13px] uppercase tracking-[0.2em] text-[#c9baa3]">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & tablet graceful stack */}
      <div className="px-6 py-20 lg:hidden">
        <p className="text-[13px] font-medium uppercase tracking-[0.26em] text-[#a59379]">
          Atelier Anatomy
        </p>
        <div className="relative mt-6 aspect-[16/10] w-full overflow-hidden">
          <Image
            src="/images/craftsmanship-hinge.jpg"
            alt="Hand-polished acetate and titanium hinge"
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div className="mt-10 space-y-10">
          {CHAPTERS.map((ch) => (
            <div key={ch.number} className="border-t border-white/15 pt-6">
              <span className="font-sans text-lg text-[#a59379]">
                {ch.number} — {ch.label}
              </span>
              <h2 className="mt-2 font-sans text-4xl font-light">
                {ch.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#dfd5c4]">
                {ch.copy}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
