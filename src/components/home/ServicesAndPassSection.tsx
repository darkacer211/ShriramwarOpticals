"use client";

import Link from "next/link";
import { ArrowRight, Calendar, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { useStore } from "../StoreProvider";

const jakartaStyle = { fontFamily: "var(--font-jakarta), sans-serif" };
const monoStyle = { fontFamily: "var(--font-plex-mono), monospace" };

export function ServicesAndPassSection() {
  const { openEyeTest, openAccount } = useStore();

  return (
    <section
      style={jakartaStyle}
      className="mx-auto max-w-[1440px] space-y-10 px-6 py-20 md:px-10 md:py-24"
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="flex flex-col justify-between border border-[#1C1917]/10 bg-[#f7f7f5] p-8 transition-colors hover:bg-[#efefec] md:p-10">
          <div>
            <Calendar className="h-5 w-5 text-[#1C1917]" strokeWidth={1.6} />
            <p
              style={monoStyle}
              className="mt-5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#57534E]"
            >
              In-Store Service
            </p>
            <h3
              style={{ ...jakartaStyle, letterSpacing: "-0.03em", lineHeight: 1.15 }}
              className="mt-2.5 text-3xl font-semibold text-[#1C1917] md:text-[34px]"
            >
              Book an Eye Test
            </h3>
            <p className="mt-3 max-w-md text-[15px] font-normal leading-[1.6] text-[#57534E]">
              Schedule a precision eye examination right at our store. Confirm
              your preferred slot by phone or email.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={openEyeTest}
              style={monoStyle}
              className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#1C1917] underline underline-offset-4 hover:text-[#57534E]"
            >
              Book Appointment <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <a
              href={siteConfig.phoneHref}
              style={monoStyle}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#57534E] hover:text-[#1C1917]"
            >
              <Phone className="h-3.5 w-3.5" />
              {siteConfig.phone}
            </a>
            <a
              href={`mailto:${siteConfig.email}`}
              style={monoStyle}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#57534E] hover:text-[#1C1917]"
            >
              <Mail className="h-3.5 w-3.5" />
              Email
            </a>
          </div>
        </div>

        <div className="flex flex-col justify-between border border-[#1C1917]/10 bg-[#f7f7f5] p-8 transition-colors hover:bg-[#efefec] md:p-10">
          <div>
            <MapPin className="h-5 w-5 text-[#1C1917]" strokeWidth={1.6} />
            <p
              style={monoStyle}
              className="mt-5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#57534E]"
            >
              Store Locator
            </p>
            <h3
              style={{ ...jakartaStyle, letterSpacing: "-0.03em", lineHeight: 1.15 }}
              className="mt-2.5 text-3xl font-semibold text-[#1C1917] md:text-[34px]"
            >
              Visit {siteConfig.name}
            </h3>
            <p className="mt-3 max-w-md text-[15px] font-normal leading-[1.6] text-[#57534E]">
              Explore authentic multi-brand sunglasses, prescription frames, and
              BLU screen optics in person with personalized fitting.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <a
              href={siteConfig.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={monoStyle}
              className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#1C1917] underline underline-offset-4 hover:text-[#57534E]"
            >
              Open in Google Maps <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <Link
              href="/stores"
              style={monoStyle}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#57534E] hover:text-[#1C1917]"
            >
              Store Details <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Shriramwar Member Pass Banner */}
      <div className="flex flex-col items-start justify-between gap-6 border border-[#1C1917]/10 bg-[#f7f7f5] px-8 py-10 md:flex-row md:items-center md:px-12">
        <div>
          <p
            style={monoStyle}
            className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#57534E]"
          >
            {siteConfig.name} Member Pass
          </p>
          <h3
            style={{ ...jakartaStyle, letterSpacing: "-0.03em", lineHeight: 1.15 }}
            className="mt-2.5 text-3xl font-semibold text-[#1C1917] md:text-[34px]"
          >
            Exclusive offers on multi-brand eyewear & lenses.
          </h3>
          <p className="mt-2.5 text-[15px] font-normal leading-[1.6] text-[#57534E]">
            Use code{" "}
            <strong
              style={monoStyle}
              className="text-[12px] font-medium uppercase tracking-[0.1em] text-[#1C1917]"
            >
              PASS20
            </strong>{" "}
            at checkout for 20% off eligible frames and upgrades.
          </p>
        </div>
        <button
          type="button"
          onClick={openAccount}
          style={monoStyle}
          className="w-full shrink-0 bg-[#1C1917] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#3a332d] md:w-auto"
        >
          Join Now
        </button>
      </div>
    </section>
  );
}
