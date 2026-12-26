"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/format";
import { useCart } from "./CartProvider";
import { useStore } from "./StoreProvider";

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { cart, openCart, openSearch } = useCart();
  const { wishlistIds, openEyeTest, openAccount } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const overHero = isHome && !scrolled && !mobileOpen && !activeMenu;
  const count = cart?.totalQuantity ?? 0;

  return (
    <>
      <header
        onMouseLeave={() => setActiveMenu(null)}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-400",
          overHero
            ? "bg-transparent text-[#1C1917]"
            : "border-b border-[#1C1917]/10 bg-white/94 text-[#1C1917] backdrop-blur-xl"
        )}
      >
        <div className="relative mx-auto flex h-[66px] max-w-[1440px] items-center justify-between gap-2 px-3.5 sm:px-6 lg:h-[90px] lg:gap-4 lg:px-10">
          {/* Left: Mobile toggle + Logo (left of Sunglasses) + Desktop categories */}
          <div className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3.5 xl:gap-5">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#1C1917]/25 lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <Link
              href="/"
              aria-label={siteConfig.name}
              className="shrink-0"
            >
              <Image
                src={siteConfig.logo}
                alt=""
                width={383}
                height={266}
                priority
                className="h-9 w-auto object-contain sm:h-11 lg:h-[68px]"
              />
            </Link>

            <nav className="hidden items-center gap-3 xl:gap-4 lg:flex" aria-label="Primary categories">
              {siteConfig.megaMenu.map((item) => {
                const active = pathname.startsWith(item.href);
                const open = activeMenu === item.label;
                return (
                  <div
                    key={item.label}
                    onMouseEnter={() => setActiveMenu(item.label)}
                    className="relative py-2"
                  >
                    <Link
                      href={item.href}
                      className={cn(
                        "inline-flex items-center gap-0.5 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.12em] transition-opacity",
                        active || open ? "text-[#1C1917] opacity-100" : "text-[#57534E] hover:text-[#1C1917]"
                      )}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={cn(
                          "h-3 w-3 transition-transform duration-200",
                          open && "rotate-180"
                        )}
                      />
                    </Link>
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Center Brand Name: compact centered on mobile; slides from right-of-hero to dead-center on desktop */}
          <Link
            href="/"
            className={cn(
              "min-w-0 truncate text-center font-serif text-[16px] font-semibold tracking-[0.06em] text-[#1C1917] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-[21px] sm:tracking-[0.16em] lg:absolute lg:left-1/2 lg:whitespace-nowrap lg:text-[26px] lg:tracking-[0.24em] xl:text-[28px]",
              overHero
                ? "lg:translate-x-[calc(-50%+10vw)] xl:translate-x-[calc(-50%+135px)]"
                : "lg:-translate-x-1/2"
            )}
          >
            {siteConfig.name}
          </Link>

          {/* Right: Utilities (mobile shows Search + Bag; Wishlist & Account live inside mobile drawer) */}
          <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search brands and eyewear"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#1C1917]/20 text-[#1C1917] transition-colors hover:border-[#1C1917] hover:bg-[#1C1917]/5 xl:w-auto xl:gap-2 xl:px-3"
            >
              <Search className="h-[15px] w-[15px]" strokeWidth={1.7} />
              <span className="hidden text-[11px] font-semibold uppercase tracking-[0.13em] xl:inline">
                Search
              </span>
            </button>

            <Link
              href="/wishlist"
              aria-label="Saved wishlist"
              className="relative hidden h-9 w-9 items-center justify-center rounded-full text-[#1C1917] transition-colors hover:bg-[#1C1917]/10 lg:inline-flex"
            >
              <Heart className="h-[17px] w-[17px]" strokeWidth={1.7} />
              {wishlistIds.length > 0 && (
                <span className="absolute right-0.5 top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1C1917] px-1 text-[9px] font-semibold text-white">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openAccount}
              aria-label="Account sign in"
              className="hidden h-9 w-9 items-center justify-center rounded-full text-[#1C1917] transition-colors hover:bg-[#1C1917]/10 lg:inline-flex"
            >
              <User className="h-[17px] w-[17px]" strokeWidth={1.7} />
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label="Open shopping bag"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#1C1917]/30 px-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1C1917] transition-colors hover:bg-[#1C1917] hover:text-white sm:px-3.5"
            >
              <ShoppingBag className="h-[14px] w-[14px]" strokeWidth={1.7} />
              <span>{count}</span>
            </button>
          </div>
        </div>

        {/* Clean Desktop Mega Menu */}
        <AnimatePresence>
          {activeMenu && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="hidden border-t border-[#1C1917]/10 bg-white lg:block"
            >
              <div className="mx-auto flex max-w-[1440px] gap-16 px-10 py-9">
                {siteConfig.megaMenu
                  .find((m) => m.label === activeMenu)
                  ?.groups.map((group) => (
                    <div key={group.heading} className="min-w-[170px]">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E]">
                        {group.heading}
                      </p>
                      <ul className="mt-4 space-y-2.5 text-sm font-normal">
                        {group.links.map((link) => (
                          <li key={link.label}>
                            <Link
                              href={link.href}
                              onClick={() => setActiveMenu(null)}
                              className="text-[#57534E] transition-colors hover:text-[#1C1917]"
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}

                <div className="ml-auto flex flex-col justify-center gap-3 border-l border-[#1C1917]/10 pl-10">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMenu(null);
                      openEyeTest();
                    }}
                    className="bg-[#1C1917] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#3a332d]"
                  >
                    Book In-Store Eye Test
                  </button>
                  <a
                    href={siteConfig.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setActiveMenu(null)}
                    className="border border-[#1C1917]/25 px-5 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1C1917] transition-colors hover:border-[#1C1917]"
                  >
                    Get Directions
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Full-Screen Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-white px-6 pb-10 pt-24 text-[#1C1917] lg:hidden"
          >
            <nav className="flex flex-col gap-4">
              {siteConfig.nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-[#1C1917]/10 pb-3.5 font-serif text-3xl font-medium tracking-[-0.02em]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between border-b border-[#1C1917]/10 pb-3.5 font-serif text-3xl font-medium tracking-[-0.02em]"
              >
                <span>Wishlist</span>
                <span className="font-sans text-sm font-semibold text-[#57534E]">
                  {wishlistIds.length}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openAccount();
                }}
                className="border-b border-[#1C1917]/10 pb-3.5 text-left font-serif text-3xl font-medium tracking-[-0.02em]"
              >
                Account
              </button>
            </nav>

            <div className="mt-8 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openEyeTest();
                }}
                className="w-full bg-[#1C1917] px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white"
              >
                Book In-Store Eye Test
              </button>
              <a
                href={siteConfig.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full border border-[#1C1917]/30 px-4 py-3.5 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1C1917]"
              >
                Open Store Map
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
