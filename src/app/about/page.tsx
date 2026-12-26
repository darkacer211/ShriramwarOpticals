import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, Mail, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: `About ${siteConfig.name}`,
  description: siteConfig.description,
};

export default function AboutPage() {
  return (
    <div className="pb-28 pt-36 md:pt-44">
      <section className="mx-auto max-w-[1440px] px-6 md:px-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#57534E]">
          {siteConfig.tagline}
        </p>
        <h1 className="mt-4 max-w-4xl font-serif text-5xl font-medium leading-[0.98] tracking-[-0.02em] text-[#1C1917] md:text-7xl">
          Curated eyewear from trusted global & Indian brands.
        </h1>
        <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-[#57534E]">
          At {siteConfig.name}, every pair blends lasting optical clarity with
          effortless personal style. Visit our store for authentic multi-brand
          collections, prescription lenses, blue-light screen glasses, and
          precision in-store eye testing.
        </p>

        <div className="relative mt-14 aspect-[16/9] w-full overflow-hidden bg-[#f7f7f5]">
          <Image
            src="/images/craftsmanship-hinge.jpg"
            alt="Precision eyewear hinge and frame craftsmanship"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
      </section>

      <section
        id="optics"
        className="mx-auto mt-24 grid max-w-[1440px] grid-cols-1 gap-12 border-t border-[#1C1917]/10 px-6 pt-16 md:grid-cols-3 md:px-10"
      >
        <div>
          <span className="font-serif text-3xl font-medium text-[#1C1917]">01</span>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.02em] text-[#1C1917]">
            Authentic Multi-Brand Catalog
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#57534E]">
            Browse sunglasses, prescription eyeglasses, and BLU screen frames
            across leading eyewear brands — filter by brand, shape, and fit size
            right from our catalog or live search.
          </p>
        </div>

        <div id="sizing">
          <span className="font-serif text-3xl font-medium text-[#1C1917]">02</span>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.02em] text-[#1C1917]">
            Fit & Sizing Guide
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#57534E]">
            Inner temple measurements show three values in millimeters:{" "}
            <strong className="font-semibold text-[#1C1917]">
              Lens Width □ Bridge – Temple
            </strong>
            . 48–50mm suits narrow fits, 51–53mm universal medium, and 54mm+ or
            shield silhouettes wide coverage.
          </p>
        </div>

        <div id="warranty">
          <span className="font-serif text-3xl font-medium text-[#1C1917]">03</span>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.02em] text-[#1C1917]">
            Shipping, Care & Support
          </h2>
          <p id="shipping" className="mt-4 text-sm leading-relaxed text-[#57534E]">
            Free shipping over ₹2,000 with 14-day returns on unworn frames.
          </p>
          <p id="care" className="mt-3 text-sm leading-relaxed text-[#57534E]">
            Rinse lenses gently with lukewarm water and wipe with a clean
            microfiber cloth. Visit our store anytime for free nose-pad & frame
            adjustments.
          </p>
        </div>
      </section>

      <div className="mx-auto mt-16 flex max-w-[1440px] flex-wrap items-center gap-4 px-6 md:px-10">
        <Link
          href="/collections"
          className="inline-flex items-center gap-3 bg-[#1C1917] px-8 py-4 text-[12px] font-semibold uppercase tracking-[0.15em] text-white hover:bg-[#3a332d]"
        >
          Shop Eyewear
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <a
          href={siteConfig.phoneHref}
          className="inline-flex items-center gap-2 border border-[#1C1917]/25 px-6 py-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1C1917]"
        >
          <Phone className="h-3.5 w-3.5" />
          {siteConfig.phone}
        </a>
        <a
          href={`mailto:${siteConfig.email}`}
          className="inline-flex items-center gap-2 border border-[#1C1917]/25 px-6 py-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1C1917]"
        >
          <Mail className="h-3.5 w-3.5" />
          Email Us
        </a>
        <a
          href={siteConfig.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 border border-[#1C1917]/25 px-6 py-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1C1917]"
        >
          Store Map
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
