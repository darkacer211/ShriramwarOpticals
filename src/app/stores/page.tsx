"use client";

import { Calendar, Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";

function InstagramIcon({ className = "h-4 w-4 shrink-0" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
import { siteConfig } from "@/lib/site";
import { STORE_LOCATIONS } from "@/lib/shopify/mock-data";
import { useStore } from "@/components/StoreProvider";

export default function StoresPage() {
  const { openEyeTest } = useStore();
  const store = STORE_LOCATIONS[0];

  return (
    <div className="mx-auto max-w-[1440px] px-6 pb-28 pt-36 md:px-10 md:pt-44">
      <div className="border-b border-[#1C1917]/10 pb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#57534E]">
          Store Locator & Eye Testing
        </p>
        <h1 className="mt-3 font-serif text-5xl font-medium leading-none tracking-[-0.02em] text-[#1C1917] md:text-7xl">
          Visit {siteConfig.name}
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#57534E]">
          {siteConfig.tagline} — stop by for authentic multi-brand eyewear,
          expert frame fitting, and precision in-store eye examinations.
        </p>
      </div>

      {/* Store Card */}
      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between border border-[#1C1917]/10 bg-[#f7f7f5] p-8 md:p-12 lg:col-span-7">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E]">
              {store.city}
            </span>
            <h2 className="mt-2 font-serif text-4xl font-medium tracking-[-0.02em] text-[#1C1917]">
              {store.name}
            </h2>

            <div className="mt-6 space-y-3 text-sm text-[#57534E]">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1C1917]" />
                <span>{store.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#1C1917]" />
                <span>{store.hours}</span>
              </p>
              <a
                href={siteConfig.phoneHref}
                className="flex items-center gap-2.5 hover:text-[#1C1917]"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#1C1917]" />
                <span>{siteConfig.phone}</span>
              </a>
              <a
                href={`mailto:${siteConfig.email}`}
                className="flex items-center gap-2.5 hover:text-[#1C1917]"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#1C1917]" />
                <span>{siteConfig.email}</span>
              </a>
              <a
                href={siteConfig.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 hover:text-[#1C1917]"
              >
                <InstagramIcon className="h-4 w-4 shrink-0 text-[#1C1917]" />
                <span>{siteConfig.instagramHandle}</span>
              </a>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {store.services.map((srv) => (
                <span
                  key={srv}
                  className="border border-[#1C1917]/15 bg-white px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E]"
                >
                  {srv}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href={siteConfig.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#1C1917] px-7 py-3.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#3a332d]"
            >
              Open in Google Maps
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={openEyeTest}
              className="inline-flex items-center gap-2 border border-[#1C1917]/30 px-7 py-3.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1C1917] hover:bg-[#1C1917] hover:text-white"
            >
              <Calendar className="h-3.5 w-3.5" />
              Book In-Store Eye Test
            </button>
          </div>
        </div>

        {/* In-Store Eye Test Appointment Card */}
        <div
          id="eye-test"
          className="flex flex-col justify-between border border-[#1C1917]/10 bg-white p-8 md:p-10 lg:col-span-5"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#57534E]">
              Appointments
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.02em] text-[#1C1917]">
              Test Your Eyes In-Store
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
              Reserve a dedicated slot for a thorough eye test at{" "}
              <strong className="text-[#1C1917]">{siteConfig.name}</strong>.
              Reach us directly by phone or email to confirm your visit.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <a
              href={siteConfig.phoneHref}
              className="flex w-full items-center justify-center gap-2 bg-[#1C1917] py-3.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#3a332d]"
            >
              <Phone className="h-4 w-4" />
              Call {siteConfig.phone}
            </a>
            <a
              href={`mailto:${siteConfig.email}?subject=In-Store%20Eye%20Test%20Appointment`}
              className="flex w-full items-center justify-center gap-2 border border-[#1C1917]/25 py-3.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1C1917] hover:bg-[#f7f7f5]"
            >
              <Mail className="h-4 w-4" />
              {siteConfig.email}
            </a>
            <button
              type="button"
              onClick={openEyeTest}
              className="w-full py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E] underline underline-offset-4 hover:text-[#1C1917]"
            >
              Or fill quick request form
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
