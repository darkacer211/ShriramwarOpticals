"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";

export function EditorialSplit() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const leftY = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const rightY = useTransform(scrollYProgress, [0, 1], [-28, 28]);

  return (
    <section
      ref={ref}
      className="overflow-hidden border-t border-[#1C1917]/10 bg-[#f7f7f5] py-24 md:py-32"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 px-6 md:grid-cols-12 md:gap-16 md:px-10">
        <motion.div
          style={{ y: leftY }}
          className="relative aspect-[3/4] overflow-hidden bg-[#f5f4f1] md:col-span-6"
        >
          <Image
            src="/images/lookbook-editorial.jpg"
            alt="Shriramwar Opticals Season IV editorial portrait against sunlit travertine architecture"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </motion.div>

        <motion.div
          style={{ y: rightY }}
          className="flex flex-col items-start md:col-span-5 md:col-start-8"
        >
          <span className="text-[13px] font-medium uppercase tracking-[0.28em] text-[#57534E]">
            Campaign Essay — Season IV
          </span>
          <h2 className="mt-5 font-sans text-5xl font-light leading-[1.02] text-[#1C1917] md:text-6xl">
            Quiet geometry meets Mediterranean light.
          </h2>
          <p className="mt-6 text-[15px] leading-relaxed text-[#463222]">
            Photographed at dusk between monolithic travertine walls, Season IV
            explores how shadow defines proportion. Every bridge width, temple
            taper, and lens curvature is calibrated for stillness—never excess.
          </p>

          <div className="mt-8 grid w-full grid-cols-2 gap-6 border-t border-[#1C1917]/10 pt-8">
            <div>
              <p className="text-[12px] uppercase tracking-[0.22em] text-[#57534E]">
                Design Studio
              </p>
              <p className="mt-1 font-sans text-2xl">Milan, Italy</p>
            </div>
            <div>
              <p className="text-[12px] uppercase tracking-[0.22em] text-[#57534E]">
                Titanium Forging
              </p>
              <p className="mt-1 font-sans text-2xl">Sabae, Japan</p>
            </div>
          </div>

          <Link
            href="/lookbook"
            className="group mt-10 inline-flex items-center gap-3 bg-[#1C1917] px-8 py-4 text-[13px] font-medium uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#a59379] hover:text-[#1C1917]"
          >
            Enter the Lookbook
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
