"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";

export function HeroParallax() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.18]);
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "28%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0]);

  return (
    <section
      ref={ref}
      className="film-grain relative h-[100svh] min-h-[680px] w-full overflow-hidden bg-[#1C1917] text-white"
    >
      {/* Background image with continuous scroll parallax */}
      <motion.div
        style={{ scale: imageScale, y: imageY }}
        className="absolute inset-0 h-full w-full will-change-transform"
      >
        <Image
          src="/images/hero-solis.jpg"
          alt="Shriramwar Opticals sculptural matte obsidian sunglasses on carved basalt stone"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1C1917]/88 via-[#1C1917]/45 to-[#1C1917]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/85 via-transparent to-[#1C1917]/40" />
      </motion.div>

      {/* Editorial Foreground */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-end px-6 pb-16 pt-32 md:px-10 md:pb-24"
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 flex items-center gap-4"
        >
          <span className="h-px w-10 bg-[#a59379]" />
          <span className="text-[13px] font-medium uppercase tracking-[0.3em] text-[#a59379]">
            Season IV — Solitude Collection
          </span>
        </motion.div>

        <h1 className="max-w-3xl font-sans text-[clamp(3.6rem,9.2vw,8.4rem)] font-light leading-[0.9] tracking-[-0.02em]">
          <motion.span
            className="block"
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            Sculpted for
          </motion.span>
          <motion.span
            className="block italic text-[#bcad95]"
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
          >
            harsh light.
          </motion.span>
        </h1>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 flex flex-col items-start justify-between gap-8 md:flex-row md:items-end"
        >
          <p className="max-w-md text-sm leading-relaxed text-[#d4cfc4] md:text-[15px]">
            Architectural sunglasses hand-finished in Milan & Sabae. Milled
            from 8mm bio-acetate and featherweight beta-titanium with polarized
            mineral glass optics.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/collections"
              className="group inline-flex items-center gap-3 bg-white px-8 py-4 text-[13px] font-semibold uppercase tracking-[0.22em] text-[#1C1917] transition-colors hover:bg-[#a59379]"
            >
              Shop Collection
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/lookbook"
              className="inline-flex items-center gap-2 border border-white/30 px-7 py-4 text-[13px] font-medium uppercase tracking-[0.22em] text-white backdrop-blur-sm transition-colors hover:border-[#a59379] hover:text-[#a59379]"
            >
              View Lookbook
            </Link>
          </div>
        </motion.div>

        {/* Scroll cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0, duration: 0.8 }}
          className="mt-14 hidden items-center gap-3 text-[12px] uppercase tracking-[0.28em] text-[#c9baa3] md:flex"
        >
          <motion.span
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowDown className="h-3.5 w-3.5 text-[#a59379]" />
          </motion.span>
          <span>Scroll to explore</span>
        </motion.div>
      </motion.div>
    </section>
  );
}
