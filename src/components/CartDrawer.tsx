"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import { useState } from "react";
import { formatMoney } from "@/lib/format";
import { useCart } from "./CartProvider";

export function CartDrawer() {
  const {
    cart,
    isOpen,
    isPending,
    error,
    closeCart,
    updateItem,
    removeItem,
    applyPromo,
    setNote,
  } = useCart();
  const [demoNotice, setDemoNotice] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [noteInput, setNoteInput] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);

  const lines = cart?.lines ?? [];
  const freeShippingThreshold = 2000;
  const subtotal = Number.parseFloat(cart?.cost.subtotalAmount.amount || "0");
  const total = Number.parseFloat(cart?.cost.totalAmount.amount || "0");
  const discountApplied = Math.max(0, subtotal - total);
  const remaining = Math.max(0, freeShippingThreshold - subtotal);
  const progress = Math.min(100, (subtotal / freeShippingThreshold) * 100);
  const activeCode = cart?.discountCodes?.[0];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeCart}
            className="fixed inset-0 z-[60] bg-[#1C1917]/60 backdrop-blur-sm"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-0 top-0 z-[61] flex h-full w-full max-w-md flex-col bg-white text-[#1C1917] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#1C1917]/10 px-6 py-5">
              <div className="flex items-center gap-3">
                <ShoppingBag className="h-4 w-4 text-[#57534E]" />
                <h2 className="text-[13px] font-semibold uppercase tracking-[0.22em]">
                  Your Bag ({cart?.totalQuantity ?? 0})
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close shopping bag"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#1C1917]/10 transition-colors hover:bg-[#1C1917] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Free shipping bar */}
            {lines.length > 0 && (
              <div className="border-b border-[#1C1917]/10 bg-[#f5f4f1]/60 px-6 py-3.5">
                <p className="text-[13px] tracking-[0.06em] text-[#3a281b]">
                  {remaining === 0
                    ? "Complimentary shipping unlocked."
                    : `Add ₹${remaining.toFixed(0)} more for free shipping.`}
                </p>
                <div className="mt-2 h-[2px] w-full bg-[#1C1917]/10">
                  <motion.div
                    className="h-full bg-[#57534E]"
                    initial={false}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="mx-6 mt-4 border border-red-900/20 bg-red-50 px-4 py-3 text-xs text-red-900">
                {error}
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {lines.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <span className="font-sans text-3xl text-[#1C1917]/85">
                    Your bag is empty
                  </span>
                  <p className="mt-3 max-w-xs text-sm text-[#57534E]">
                    Explore multi-brand sunglasses, prescription eyeglasses, and BLU screen frames.
                  </p>
                  <Link
                    href="/collections"
                    onClick={closeCart}
                    className="mt-8 inline-flex items-center gap-2 bg-[#1C1917] px-7 py-3.5 text-[13px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#4b3625]"
                  >
                    Explore Collection
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-6">
                  <ul className="space-y-6">
                    {lines.map((line) => (
                      <motion.li
                        key={line.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="flex gap-4 border-b border-[#1C1917]/10 pb-6"
                      >
                        <Link
                          href={`/products/${line.merchandise.product.handle}`}
                          onClick={closeCart}
                          className="relative h-28 w-22 shrink-0 overflow-hidden bg-[#f5f4f1]"
                        >
                          <Image
                            src={line.merchandise.image.url}
                            alt={
                              line.merchandise.image.altText ||
                              line.merchandise.product.title
                            }
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                        </Link>

                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                href={`/products/${line.merchandise.product.handle}`}
                                onClick={closeCart}
                                className="font-sans text-xl leading-tight hover:text-[#57534E]"
                              >
                                {line.merchandise.product.title}
                              </Link>
                              <span className="text-sm font-medium">
                                {formatMoney(line.cost.totalAmount)}
                              </span>
                            </div>
                            <p className="mt-1 text-[13px] uppercase tracking-[0.14em] text-[#57534E]">
                              {line.merchandise.title}
                            </p>
                            {line.attributes?.map((attr) => (
                              <p
                                key={`${attr.key}-${attr.value}`}
                                className="mt-0.5 text-[13px] text-[#5a4634]"
                              >
                                {attr.key}: {attr.value}
                              </p>
                            ))}
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#1C1917]/20">
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() =>
                                  updateItem(line.id, line.quantity - 1)
                                }
                                aria-label="Decrease quantity"
                                className="px-2.5 py-1.5 transition-colors hover:bg-[#1C1917] hover:text-white disabled:opacity-40"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-8 text-center text-xs font-medium">
                                {line.quantity}
                              </span>
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() =>
                                  updateItem(line.id, line.quantity + 1)
                                }
                                aria-label="Increase quantity"
                                className="px-2.5 py-1.5 transition-colors hover:bg-[#1C1917] hover:text-white disabled:opacity-40"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => removeItem(line.id)}
                              aria-label="Remove item"
                              className="inline-flex items-center gap-1 text-[13px] uppercase tracking-[0.14em] text-[#57534E] transition-colors hover:text-[#1C1917] disabled:opacity-40"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Remove
                            </button>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </ul>

                  {/* Promo Code (Shopify cartDiscountCodesUpdate) */}
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!promoInput.trim()) return;
                      await applyPromo(promoInput);
                      setPromoInput("");
                    }}
                    className="space-y-2"
                  >
                    <label className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.2em] text-[#57534E]">
                      <Tag className="h-3 w-3" />
                      Promo Code (try Shriramwar Opticals10 or PASS20)
                    </label>
                    <div className="flex gap-2">
                      <input
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Enter coupon code"
                        className="flex-1 border border-[#1C1917]/20 bg-transparent px-3 py-2 text-[16px] uppercase outline-none focus:border-[#1C1917] sm:text-xs"
                      />
                      <button
                        type="submit"
                        disabled={isPending}
                        className="border border-[#1C1917] px-4 py-2 text-[12px] font-medium uppercase tracking-[0.18em] hover:bg-[#1C1917] hover:text-white"
                      >
                        Apply
                      </button>
                    </div>
                    {activeCode && (
                      <p className="text-[13px] text-[#5a4634]">
                        {activeCode.applicable
                          ? `Code ${activeCode.code} applied.`
                          : `Code ${activeCode.code} not applicable in demo mode.`}
                      </p>
                    )}
                  </form>

                  {/* Order / Rx Note (Shopify cartNoteUpdate) */}
                  <div className="space-y-2">
                    <label className="block text-[12px] font-semibold uppercase tracking-[0.2em] text-[#57534E]">
                      Gift or Prescription Note
                    </label>
                    <div className="flex gap-2">
                      <input
                        value={noteInput}
                        onChange={(e) => {
                          setNoteInput(e.target.value);
                          setNoteSaved(false);
                        }}
                        placeholder={cart?.note || "Optional note or PD value"}
                        className="flex-1 border border-[#1C1917]/20 bg-transparent px-3 py-2 text-xs outline-none focus:border-[#1C1917]"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          await setNote(noteInput);
                          setNoteSaved(true);
                        }}
                        className="border border-[#1C1917]/25 px-3 py-2 text-[12px] uppercase tracking-[0.14em] hover:border-[#1C1917]"
                      >
                        {noteSaved ? "Saved" : "Save"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            {lines.length > 0 && (
              <div className="border-t border-[#1C1917]/10 bg-white px-6 py-6">
                {discountApplied > 0 && (
                  <div className="mb-1.5 flex justify-between text-xs text-[#57534E]">
                    <span>Discount</span>
                    <span>
                      -{formatMoney({ amount: discountApplied.toFixed(2), currencyCode: cart!.cost.totalAmount.currencyCode })}
                    </span>
                  </div>
                )}
                <div className="flex items-baseline justify-between">
                  <span className="text-[13px] uppercase tracking-[0.2em] text-[#57534E]">
                    Total
                  </span>
                  <span className="font-sans text-2xl">
                    {formatMoney(cart!.cost.totalAmount)}
                  </span>
                </div>
                <p className="mt-1 text-[13px] text-[#57534E]">
                  Taxes and duties calculated at Shopify hosted checkout.
                </p>

                {cart?.isDemo ? (
                  <div className="mt-4 space-y-2.5">
                    <button
                      type="button"
                      onClick={() => setDemoNotice(true)}
                      className="flex w-full items-center justify-center gap-2 bg-[#1C1917] px-6 py-4 text-[13px] font-medium uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#4b3625]"
                    >
                      Proceed to Checkout
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    {demoNotice && (
                      <p className="border border-[#a59379]/60 bg-[#f5f4f1] p-3 text-xs leading-relaxed text-[#33302b]">
                        <strong>Demo mode active.</strong> Your bag, lens
                        selection, promo code, and note are all wired to the
                        Shopify Cart API. Connect <code>.env.local</code> later
                        to redirect straight to live checkout.
                      </p>
                    )}
                  </div>
                ) : (
                  <a
                    href={cart?.checkoutUrl}
                    className="mt-4 flex w-full items-center justify-center gap-2 bg-[#1C1917] px-6 py-4 text-[13px] font-medium uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#4b3625]"
                  >
                    Checkout with Shopify
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
