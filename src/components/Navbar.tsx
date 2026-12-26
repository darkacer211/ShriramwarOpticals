"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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

function EyeglassesMark() {
  return (
    <Image
      src="/images/logo-specs-gold.png"
      alt=""
      width={256}
      height={113}
      priority
      className="shriramwar-wordmark__glasses"
    />
  );
}

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { cart, openCart, openSearch } = useCart();
  const { wishlistIds, openEyeTest, openAccount } = useStore();

  const headerRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  useEffect(() => {
    const updateHeader = () => {
      setScrolled(window.scrollY > 40);

      const header = headerRef.current;
      if (!header) return;

      if (!isHome || mobileOpen || activeMenu) {
        header.style.transform = "";
        header.style.pointerEvents = "";
        return;
      }

      const headerHeight = header.offsetHeight;
      // Stay pinned for the 1st screen (100vh); after scrolling past 1st page, scroll away 1:1 by the bar's own height
      const hideOffset = Math.min(
        headerHeight,
        Math.max(0, window.scrollY - window.innerHeight)
      );

      header.style.transform =
        hideOffset > 0 ? `translate3d(0, -${hideOffset}px, 0)` : "";
      header.style.pointerEvents = hideOffset >= headerHeight ? "none" : "";
    };

    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    window.addEventListener("resize", updateHeader, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateHeader);
      window.removeEventListener("resize", updateHeader);
    };
  }, [isHome, mobileOpen, activeMenu]);

  const overHero = isHome && !scrolled && !mobileOpen && !activeMenu;
  const count = cart?.totalQuantity ?? 0;

  return (
    <>
      <header
        ref={headerRef}
        onMouseLeave={() => setActiveMenu(null)}
        className={cn(
          "shriramwar-header",
          overHero ? "shriramwar-header--transparent" : "shriramwar-header--solid"
        )}
      >
        <div className="shriramwar-header__inner">
          {/* LEFT: Mobile menu toggle + Golden logo inside chocolate badge + Nav links */}
          <div className="shriramwar-header__left">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="shriramwar-menu-btn"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <Link
              href="/"
              aria-label={siteConfig.name}
              className="shriramwar-logo-badge"
            >
              <Image
                src={siteConfig.logo}
                alt={`${siteConfig.name} logo`}
                width={383}
                height={266}
                priority
                className="shriramwar-logo-badge__img"
              />
            </Link>

            <nav className="shriramwar-nav" aria-label="Primary categories">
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
                        "shriramwar-nav__link",
                        (active || open) && "shriramwar-nav__link--active"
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

          {/* CENTER: Luxury editorial serif wordmark — rests right of hero animation at top, glides smoothly to dead-center on scroll */}
          <Link
            href="/"
            aria-label={siteConfig.name}
            className={cn(
              "shriramwar-wordmark",
              overHero ? "shriramwar-wordmark--hero" : "shriramwar-wordmark--centered"
            )}
          >
            <EyeglassesMark />
            <span className="shriramwar-wordmark__row">
              <span aria-hidden="true" className="shriramwar-wordmark__line" />
              <span className="shriramwar-wordmark__text">
                <span className="shriramwar-wordmark__primary">Shriramwar</span>
                <span className="shriramwar-wordmark__secondary">Opticals</span>
              </span>
              <span aria-hidden="true" className="shriramwar-wordmark__line" />
            </span>
          </Link>

          {/* RIGHT: Search, Wishlist, Account, Shopping Bag */}
          <div className="shriramwar-header__right">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search brands and eyewear"
              className="shriramwar-util-btn"
            >
              <Search className="h-[16px] w-[16px]" strokeWidth={1.65} />
            </button>

            <Link
              href="/wishlist"
              aria-label="Saved wishlist"
              className="shriramwar-util-btn"
            >
              <Heart className="h-[16px] w-[16px]" strokeWidth={1.65} />
              {wishlistIds.length > 0 && (
                <span className="shriramwar-util-badge">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openAccount}
              aria-label="Account sign in"
              className="shriramwar-util-btn hidden sm:inline-flex"
            >
              <User className="h-[16px] w-[16px]" strokeWidth={1.65} />
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label="Open shopping bag"
              className="shriramwar-bag-btn"
            >
              <ShoppingBag className="h-[14px] w-[14px]" strokeWidth={1.65} />
              <span>{count}</span>
            </button>
          </div>
        </div>

        {/* Desktop Mega Menu Dropdown */}
        <AnimatePresence>
          {activeMenu && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="shriramwar-megamenu hidden lg:block"
            >
              <div className="mx-auto flex max-w-[1440px] gap-16 px-10 py-9">
                {siteConfig.megaMenu
                  .find((m) => m.label === activeMenu)
                  ?.groups.map((group) => (
                    <div key={group.heading} className="min-w-[170px]">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#70401F]">
                        {group.heading}
                      </p>
                      <ul className="mt-4 space-y-2.5 text-sm font-normal">
                        {group.links.map((link) => (
                          <li key={link.label}>
                            <Link
                              href={link.href}
                              onClick={() => setActiveMenu(null)}
                              className="text-[#57534E] transition-colors hover:text-[#211710]"
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}

                <div className="ml-auto flex flex-col justify-center gap-3 border-l border-[#382113]/12 pl-10">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMenu(null);
                      openEyeTest();
                    }}
                    className="bg-[#382113] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f6efe4] transition-colors hover:bg-[#211710]"
                  >
                    Book In-Store Eye Test
                  </button>
                  <a
                    href={siteConfig.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setActiveMenu(null)}
                    className="border border-[#382113]/30 px-5 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-[#211710] transition-colors hover:border-[#382113]"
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
            className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-[#f6f1e9] px-6 pb-10 pt-24 text-[#211710] lg:hidden"
          >
            <nav className="flex flex-col gap-4">
              {siteConfig.nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-[#382113]/12 pb-3.5 font-serif text-3xl font-medium tracking-[-0.02em]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between border-b border-[#382113]/12 pb-3.5 font-serif text-3xl font-medium tracking-[-0.02em]"
              >
                <span>Wishlist</span>
                <span className="font-sans text-sm font-semibold text-[#70401F]">
                  {wishlistIds.length}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openAccount();
                }}
                className="border-b border-[#382113]/12 pb-3.5 text-left font-serif text-3xl font-medium tracking-[-0.02em]"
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
                className="w-full bg-[#382113] px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f6efe4]"
              >
                Book In-Store Eye Test
              </button>
              <a
                href={siteConfig.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full border border-[#382113]/30 px-4 py-3.5 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-[#211710]"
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
