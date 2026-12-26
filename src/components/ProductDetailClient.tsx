"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Sun,
  Truck,
} from "lucide-react";
import { formatMoney } from "@/lib/format";
import {
  calculateLensQuote,
  type LensPricingConfig,
} from "@/lib/shopify/lens-pricing";
import type { Product } from "@/lib/shopify/types";
import { useCart } from "./CartProvider";
import {
  EMPTY_PRESCRIPTION,
  PrescriptionForm,
  prescriptionToAttributes,
  type PrescriptionData,
} from "./PrescriptionForm";
import { useStore } from "./StoreProvider";

export function ProductDetailClient({
  product,
  lensPricing,
}: {
  product: Product;
  lensPricing: LensPricingConfig;
}) {
  const { addItem, isPending } = useCart();
  const { isWishlisted, toggleWishlist } = useStore();
  const [variantIdx, setVariantIdx] = useState(0);
  const [rxData, setRxData] = useState<PrescriptionData>(EMPTY_PRESCRIPTION);
  const [showLensDetails, setShowLensDetails] = useState(false);
  const [activeImage, setActiveImage] = useState(
    product.variants[0]?.image?.url || product.featuredImage.url
  );
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string | null>("optics");

  const variant = product.variants[variantIdx] || product.variants[0];
  const basePrice = Number.parseFloat(
    (variant?.price || product.priceRange.minVariantPrice).amount
  );
  const currency = (variant?.price || product.priceRange.minVariantPrice)
    .currencyCode;

  const lensQuote = useMemo(
    () =>
      calculateLensQuote(
        lensPricing,
        {
          material: rxData.noPower ? null : rxData.material,
          design: rxData.noPower ? null : rxData.design,
          coatings: rxData.coatings,
        },
        rxData.noPower
          ? undefined
          : {
              rightDvSph: rxData.rightDv.sph,
              rightDvCyl: rxData.rightDv.cyl,
              leftDvSph: rxData.leftDv.sph,
              leftDvCyl: rxData.leftDv.cyl,
              rightAddSph: rxData.rightAdd.sph,
              leftAddSph: rxData.leftAdd.sph,
            }
      ),
    [lensPricing, rxData]
  );

  const lensAddon = lensQuote.total;
  const unitTotal = basePrice + lensAddon;
  const compareAt = variant?.compareAtPrice;
  const saved = isWishlisted(product.id);

  const gallery = Array.from(
    new Map(
      [...(variant?.image ? [variant.image] : []), ...product.images].map(
        (img) => [img.url, img]
      )
    ).values()
  );

  const handleVariantChange = (idx: number) => {
    setVariantIdx(idx);
    const nextImg = product.variants[idx]?.image?.url;
    if (nextImg) setActiveImage(nextImg);
  };

  const handleAdd = () => {
    if (!variant) return;
    const attributes = prescriptionToAttributes(rxData, lensQuote);
    addItem(variant.id, quantity, {
      attributes: attributes.length ? attributes : undefined,
      lensAddonPrice: lensAddon,
    });
  };

  const accordions = [
    {
      id: "optics",
      title: "Optics & Craftsmanship",
      body: (
        <dl className="grid grid-cols-2 gap-y-3 text-sm">
          <dt className="text-[#57534E]">Brand</dt>
          <dd className="text-right font-semibold text-[#1C1917]">{product.vendor}</dd>
          <dt className="text-[#57534E]">Frame Material</dt>
          <dd className="text-right font-medium text-[#1C1917]">{product.specs.material}</dd>
          <dt className="text-[#57534E]">Lens Specification</dt>
          <dd className="text-right font-medium text-[#1C1917]">{product.specs.lens}</dd>
          <dt className="text-[#57534E]">UV Protection</dt>
          <dd className="text-right font-medium text-[#1C1917]">{product.specs.uvProtection}</dd>
          <dt className="text-[#57534E]">Frame Fit</dt>
          <dd className="text-right font-medium text-[#1C1917]">{product.specs.fit}</dd>
          <dt className="text-[#57534E]">Weight</dt>
          <dd className="text-right font-medium text-[#1C1917]">{product.specs.weightGrams} g</dd>
        </dl>
      ),
    },
    {
      id: "sizing",
      title: "Frame Measurements & Fit",
      body: (
        <div className="space-y-4">
          <div className="border border-[#1C1917]/10 bg-[#f7f7f5] p-5">
            <svg
              viewBox="0 0 360 96"
              className="mx-auto h-auto w-full max-w-[320px]"
              fill="none"
              aria-label={`Frame dimensions: ${product.specs.dimensions}`}
            >
              <rect x="28" y="20" width="112" height="50" rx="14" stroke="#1C1917" strokeWidth="1.6" />
              <rect x="220" y="20" width="112" height="50" rx="14" stroke="#1C1917" strokeWidth="1.6" />
              <path d="M140 34 Q180 22 220 34" stroke="#1C1917" strokeWidth="1.6" />
              <line x1="8" y1="30" x2="28" y2="30" stroke="#57534E" strokeWidth="1.6" />
              <line x1="332" y1="30" x2="352" y2="30" stroke="#57534E" strokeWidth="1.6" />
              <line x1="28" y1="84" x2="140" y2="84" stroke="#57534E" strokeWidth="1" />
              <line x1="140" y1="84" x2="220" y2="84" stroke="#57534E" strokeDasharray="3 3" strokeWidth="1" />
              <text x="84" y="94" textAnchor="middle" fill="#1C1917" fontSize="10">
                {product.specs.lensWidthMm} mm Lens
              </text>
              <text x="180" y="94" textAnchor="middle" fill="#57534E" fontSize="10">
                {product.specs.bridgeMm} mm Bridge
              </text>
              <text x="276" y="94" textAnchor="middle" fill="#1C1917" fontSize="10">
                {product.specs.templeMm} mm Temple
              </text>
            </svg>
          </div>
          <p className="text-sm text-[#57534E]">
            Stamped temple measurement:{" "}
            <strong className="font-semibold text-[#1C1917]">
              {product.specs.dimensions}
            </strong>{" "}
            — tailored for a <strong className="text-[#1C1917]">{product.specs.fit}</strong> fit.
          </p>
        </div>
      ),
    },
    {
      id: "shipping",
      title: "Shipping, Returns & Warranty",
      body: (
        <p className="text-sm leading-relaxed text-[#57534E]">
          Complimentary shipping on orders over ₹2,000 with 14-day easy returns
          on unworn frames. Includes protective case, microfiber cloth, and
          in-store adjustment support at Shriramwar Opticals.
        </p>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-6 pt-32 md:px-10 md:pt-40">
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E]"
      >
        <Link href="/" className="hover:text-[#1C1917]">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href={`/collections/${product.category}`} className="hover:text-[#1C1917]">
          {product.category}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-[#1C1917]">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Gallery */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f7f7f5] md:aspect-[4/4.6]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeImage}
                initial={{ opacity: 0.25, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.25 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full w-full"
              >
                <Image
                  src={activeImage}
                  alt={product.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {gallery.length > 1 && (
            <div className="grid grid-cols-4 gap-3 sm:gap-4">
              {gallery.map((img) => (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => setActiveImage(img.url)}
                  className={`relative aspect-[3/4] overflow-hidden bg-[#f7f7f5] transition-opacity ${
                    activeImage === img.url
                      ? "ring-2 ring-[#1C1917] ring-offset-2 ring-offset-white"
                      : "opacity-65 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={img.altText || product.title}
                    fill
                    sizes="180px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Purchase Panel */}
        <div className="lg:col-span-6">
          <div className="lg:sticky lg:top-28">
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E]">
              <Link
                href={`/collections?brand=${encodeURIComponent(product.vendor)}`}
                className="text-[#1C1917] underline underline-offset-4"
              >
                {product.vendor}
              </Link>
              <span>·</span>
              <span>{product.specs.shape}</span>
              <span>·</span>
              <span>{product.specs.fit} Fit</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 normal-case tracking-normal">
                <Star className="h-3 w-3 fill-[#1C1917] text-[#1C1917]" />
                <strong className="text-[#1C1917]">{product.rating.toFixed(1)}</strong> ({product.reviewCount})
              </span>
            </div>

            <div className="mt-3 flex items-start justify-between gap-4">
              <h1 className="font-serif text-5xl font-medium leading-none tracking-[-0.02em] text-[#1C1917] md:text-6xl">
                {product.title}
              </h1>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Save to wishlist"
                className={`mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  saved
                    ? "border-[#1C1917] bg-[#1C1917] text-white"
                    : "border-[#1C1917]/25 text-[#1C1917] hover:border-[#1C1917]"
                }`}
              >
                <Heart className="h-4 w-4" fill={saved ? "currentColor" : "none"} />
              </button>
            </div>

            {product.subtitle && (
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#57534E]">
                {product.subtitle}
              </p>
            )}

            <div className="mt-5 flex items-baseline gap-3">
              <span className="font-serif text-3xl font-medium text-[#1C1917]">
                {formatMoney({ amount: unitTotal.toFixed(2), currencyCode: currency })}
              </span>
              {compareAt && Number(compareAt.amount) > basePrice && (
                <span className="text-base text-[#57534E] line-through">
                  {formatMoney(compareAt)}
                </span>
              )}
              {lensAddon > 0 && (
                <span className="text-xs text-[#57534E]">
                  (Frame {formatMoney({ amount: basePrice.toFixed(2), currencyCode: currency })} + Lenses {formatMoney({ amount: lensAddon.toFixed(2), currencyCode: currency })})
                </span>
              )}
              {variant?.availableForSale && (
                <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
                  <Check className="h-3.5 w-3.5" /> In Stock
                </span>
              )}
            </div>

            <p className="mt-5 text-[15px] font-normal leading-relaxed text-[#57534E]">
              {product.description}
            </p>

            {/* Variant Swatches */}
            <div className="mt-7 border-t border-[#1C1917]/10 pt-6">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em]">
                <span className="text-[#57534E]">Finish / Lens</span>
                <span className="text-[#1C1917]">{variant?.title}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {product.variants.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleVariantChange(idx)}
                    className={`flex items-center gap-2 border px-3.5 py-2 text-xs font-medium transition-colors ${
                      idx === variantIdx
                        ? "border-[#1C1917] bg-[#1C1917] text-white"
                        : "border-[#1C1917]/20 text-[#1C1917] hover:border-[#1C1917]"
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-white/40"
                      style={{
                        background: v.lensTintHex
                          ? `linear-gradient(135deg, ${v.swatchHex || "#1C1917"} 50%, ${v.lensTintHex} 50%)`
                          : v.swatchHex || "#1C1917",
                      }}
                    />
                    <span>{v.title}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Collapsible Lens Prescription Card ("Lens Details") */}
            <div className="mt-7 border-t border-[#1C1917]/10 pt-6">
              <button
                type="button"
                onClick={() => setShowLensDetails((prev) => !prev)}
                className="flex w-full items-center justify-between border border-[#1C1917]/25 bg-[#f7f7f5] px-4 py-3.5 text-left transition-colors hover:border-[#1C1917]"
              >
                <div className="flex items-center gap-3">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1C1917]">
                    Lens Details
                  </span>
                  {rxData.noPower && (
                    <span className="border border-[#1C1917]/25 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#1C1917]">
                      No Power
                    </span>
                  )}
                  {lensAddon > 0 && (
                    <span className="bg-[#1C1917] px-2 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-white">
                      +{formatMoney({ amount: lensAddon.toFixed(2), currencyCode: currency })}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[11px] font-medium text-[#57534E]">
                  <span className="hidden sm:inline">
                    {showLensDetails ? "Hide" : "Power & Lens Options"}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#1C1917] transition-transform duration-200 ${
                      showLensDetails ? "rotate-180" : ""
                    }`}
                  />
                </div>
              </button>

              <AnimatePresence initial={false}>
                {showLensDetails && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28 }}
                    className="overflow-hidden pt-3"
                  >
                    <PrescriptionForm
                      pricing={lensPricing}
                      value={rxData}
                      onChange={setRxData}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quantity + Add to Bag */}
            <div className="mt-7 flex items-stretch gap-3">
              <div className="inline-flex items-center border border-[#1C1917]/25">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="px-4 py-4 hover:bg-[#f7f7f5]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-10 text-center text-sm font-medium">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="px-4 py-4 hover:bg-[#f7f7f5]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={isPending || !variant?.availableForSale}
                onClick={handleAdd}
                className="flex-1 bg-[#1C1917] px-8 py-4 text-[12px] font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#3a332d] disabled:opacity-50"
              >
                {isPending
                  ? "Adding..."
                  : variant?.availableForSale
                  ? `Add to Bag — ${formatMoney({
                      amount: (unitTotal * quantity).toFixed(2),
                      currencyCode: currency,
                    })}`
                  : "Sold Out"}
              </button>
            </div>

            <div className="mt-7 grid grid-cols-3 gap-3 border-y border-[#1C1917]/10 py-5 text-center">
              <div className="flex flex-col items-center gap-1.5">
                <Sun className="h-4 w-4 text-[#1C1917]" strokeWidth={1.6} />
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                  UV400 Optics
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <Truck className="h-4 w-4 text-[#1C1917]" strokeWidth={1.6} />
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                  Free ₹2,000+
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#1C1917]" strokeWidth={1.6} />
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                  Genuine Brand
                </span>
              </div>
            </div>

            <div className="divide-y divide-[#1C1917]/10 border-b border-[#1C1917]/10">
              {accordions.map((item) => {
                const open = openAccordion === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(open ? null : item.id)}
                      className="flex w-full items-center justify-between py-5 text-left text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1C1917]"
                    >
                      <span>{item.title}</span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#57534E] transition-transform duration-300 ${
                          open ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="pb-6">{item.body}</div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
