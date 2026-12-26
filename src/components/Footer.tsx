"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Mail, MapPin, Phone } from "lucide-react";

function InstagramIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
import { siteConfig } from "@/lib/site";
import type { StorefrontStatus } from "@/lib/shopify/types";

export function Footer({ status }: { status: StorefrontStatus }) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="border-t border-[#1C1917]/10 bg-white text-[#1C1917]">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 px-6 py-16 md:grid-cols-12 md:px-10 md:py-20">
        {/* Brand + Contact + Newsletter */}
        <div className="md:col-span-5">
          <Link href="/" className="inline-flex items-center gap-3">
            <Image
              src={siteConfig.logo}
              alt={siteConfig.name}
              width={383}
              height={266}
              className="h-14 w-auto object-contain"
            />
          </Link>
          <p className="mt-2 font-serif text-xl font-medium tracking-[-0.02em] text-[#1C1917]">
            {siteConfig.tagline}
          </p>
          <p className="mt-2 max-w-sm text-sm font-normal leading-relaxed text-[#57534E]">
            {siteConfig.description}
          </p>

          <div className="mt-5 space-y-1.5 text-sm text-[#57534E]">
            <a
              href={siteConfig.phoneHref}
              className="flex items-center gap-2 hover:text-[#1C1917]"
            >
              <Phone className="h-3.5 w-3.5 text-[#1C1917]" />
              <span>{siteConfig.phone}</span>
            </a>
            <a
              href={`mailto:${siteConfig.email}`}
              className="flex items-center gap-2 hover:text-[#1C1917]"
            >
              <Mail className="h-3.5 w-3.5 text-[#1C1917]" />
              <span>{siteConfig.email}</span>
            </a>
            <a
              href={siteConfig.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-[#1C1917]"
            >
              <InstagramIcon className="h-3.5 w-3.5 text-[#1C1917]" />
              <span>{siteConfig.instagramHandle}</span>
            </a>
            <a
              href={siteConfig.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-[#1C1917]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#1C1917]" />
              <span>Store Location on Google Maps</span>
            </a>
          </div>

          <div className="mt-7 max-w-sm">
            {subscribed ? (
              <div className="flex items-center gap-2 text-xs font-medium text-[#1C1917]">
                <Check className="h-4 w-4" />
                <span>You&apos;re subscribed.</span>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="flex items-center border-b border-[#1C1917]/30 pb-2.5 focus-within:border-[#1C1917]"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email for new arrivals & offers"
                  className="w-full bg-transparent text-[16px] outline-none placeholder:text-[#57534E]/75 sm:text-sm"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="ml-3 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1C1917]"
                >
                  Join <ArrowRight className="h-3 w-3" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Clean 3 link columns */}
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1C1917]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-normal text-[#57534E]">
              {siteConfig.footerLinks.explore.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="hover:text-[#1C1917]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1C1917]">
              Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-normal text-[#57534E]">
              {siteConfig.footerLinks.services.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="hover:text-[#1C1917]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1C1917]">
              About
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-normal text-[#57534E]">
              {siteConfig.footerLinks.about.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="hover:text-[#1C1917]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Subtle legal bar */}
      <div className="border-t border-[#1C1917]/10">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-2 px-6 py-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E] sm:flex-row sm:items-center md:px-10">
          <span>&copy; {new Date().getFullYear()} {siteConfig.legalName}</span>
          <span>
            {status.mode === "live"
              ? `Shopify Live · ${status.domain}`
              : `Shopify Ready · Demo Mode`}
          </span>
        </div>
      </div>
    </footer>
  );
}
