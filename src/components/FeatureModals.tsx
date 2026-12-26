"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, Check, Mail, MapPin, Phone, X } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { useStore } from "./StoreProvider";

export function FeatureModals() {
  const { isEyeTestOpen, closeEyeTest, isAccountOpen, closeAccount } = useStore();

  // In-Store Eye Test Appointment state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [preferredDay, setPreferredDay] = useState("Tomorrow");
  const [preferredSlot, setPreferredSlot] = useState("11:30 AM");
  const [submitted, setSubmitted] = useState(false);

  // Account modal state
  const [accountEmail, setAccountEmail] = useState("");
  const [accountSent, setAccountSent] = useState(false);

  const mailtoBooking = `mailto:${siteConfig.email}?subject=${encodeURIComponent(
    `In-Store Eye Test Appointment — ${preferredDay}`
  )}&body=${encodeURIComponent(
    `Hi ${siteConfig.name},\n\nI would like to book an in-store eye test appointment.\nName: ${name}\nPhone: ${phone}\nPreferred Day: ${preferredDay}\nPreferred Time: ${preferredSlot}\n\nThank you.`
  )}`;

  return (
    <>
      {/* 1. IN-STORE EYE TEST APPOINTMENT DRAWER */}
      <AnimatePresence>
        {isEyeTestOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setSubmitted(false);
                closeEyeTest();
              }}
              className="fixed inset-0 z-[80] bg-[#1C1917]/65 backdrop-blur-md"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Book in-store eye test"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="fixed right-0 top-0 z-[81] flex h-full w-full max-w-md flex-col overflow-y-auto bg-white p-8 text-[#1C1917] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#1C1917]/10 pb-5">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E]">
                  <Calendar className="h-4 w-4 text-[#1C1917]" />
                  <span>In-Store Eye Test</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    closeEyeTest();
                  }}
                  aria-label="Close appointment drawer"
                  className="rounded-full border border-[#1C1917]/20 p-1.5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {submitted ? (
                <div className="my-auto text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#1C1917] text-white">
                    <Check className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-serif text-4xl font-medium tracking-[-0.02em]">
                    Request Ready
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
                    Thank you, <strong className="text-[#1C1917]">{name}</strong>. Confirm your{" "}
                    <strong className="text-[#1C1917]">
                      {preferredDay} · {preferredSlot}
                    </strong>{" "}
                    in-store eye test directly by phone or email:
                  </p>
                  <div className="mt-6 flex flex-col gap-3">
                    <a
                      href={siteConfig.phoneHref}
                      className="flex items-center justify-center gap-2 bg-[#1C1917] py-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call {siteConfig.phone}
                    </a>
                    <a
                      href={mailtoBooking}
                      className="flex items-center justify-center gap-2 border border-[#1C1917]/30 py-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1C1917]"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Send Email Request
                    </a>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSubmitted(true);
                  }}
                  className="mt-6 flex flex-1 flex-col gap-5"
                >
                  <div>
                    <h3 className="font-serif text-3xl font-medium tracking-[-0.02em]">
                      Visit {siteConfig.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                      Book your eye checkup at our store — confirm instantly by
                      phone or email.
                    </p>
                  </div>

                  {/* Direct quick contact buttons */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href={siteConfig.phoneHref}
                      className="flex items-center justify-center gap-1.5 border border-[#1C1917]/20 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1C1917] hover:bg-[#1C1917] hover:text-white"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call Now
                    </a>
                    <a
                      href={`mailto:${siteConfig.email}`}
                      className="flex items-center justify-center gap-1.5 border border-[#1C1917]/20 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1C1917] hover:bg-[#1C1917] hover:text-white"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Email Us
                    </a>
                  </div>

                  <div className="space-y-4 border-t border-[#1C1917]/10 pt-4">
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full border-b border-[#1C1917]/25 bg-transparent py-2.5 text-[16px] outline-none focus:border-[#1C1917] sm:text-sm"
                    />
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone number"
                      className="w-full border-b border-[#1C1917]/25 bg-transparent py-2.5 text-[16px] outline-none focus:border-[#1C1917] sm:text-sm"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email (optional)"
                      className="w-full border-b border-[#1C1917]/25 bg-transparent py-2.5 text-[16px] outline-none focus:border-[#1C1917] sm:text-sm"
                    />
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E]">
                      Preferred Day
                    </p>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {["Today", "Tomorrow", "Weekend"].map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setPreferredDay(d)}
                          className={`border py-2.5 text-xs font-medium ${
                            preferredDay === d
                              ? "border-[#1C1917] bg-[#1C1917] text-white"
                              : "border-[#1C1917]/20 text-[#57534E]"
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E]">
                      Time Slot
                    </p>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {["11:30 AM", "3:00 PM", "6:00 PM"].map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setPreferredSlot(slot)}
                          className={`border py-2.5 text-xs font-medium ${
                            preferredSlot === slot
                              ? "border-[#1C1917] bg-[#1C1917] text-white"
                              : "border-[#1C1917]/20 text-[#57534E]"
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <a
                    href={siteConfig.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] underline underline-offset-4 hover:text-[#1C1917]"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    View store location on Google Maps
                  </a>

                  <button
                    type="submit"
                    className="mt-auto bg-[#1C1917] py-4 text-[12px] font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#3a332d]"
                  >
                    Request Appointment
                  </button>
                </form>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* 2. ACCOUNT MODAL */}
      <AnimatePresence>
        {isAccountOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setAccountSent(false);
                closeAccount();
              }}
              className="fixed inset-0 z-[80] bg-[#1C1917]/65 backdrop-blur-md"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="fixed inset-x-4 top-1/2 z-[81] mx-auto max-w-md -translate-y-1/2 bg-white p-8 text-[#1C1917] shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-3xl font-medium tracking-[-0.02em]">
                  {siteConfig.name}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setAccountSent(false);
                    closeAccount();
                  }}
                  aria-label="Close sign in"
                  className="rounded-full border border-[#1C1917]/20 p-1.5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {accountSent ? (
                <p className="mt-6 text-sm leading-relaxed text-[#57534E]">
                  Sign-in link prepared for{" "}
                  <strong className="text-[#1C1917]">{accountEmail}</strong>.
                  Once Shopify Customer Accounts are connected, this signs
                  directly into your orders and prescriptions.
                </p>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setAccountSent(true);
                  }}
                  className="mt-5 space-y-4"
                >
                  <p className="text-sm leading-relaxed text-[#57534E]">
                    Sign in to track orders, view saved prescriptions, and
                    access member offers.
                  </p>
                  <input
                    required
                    type="email"
                    value={accountEmail}
                    onChange={(e) => setAccountEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full border-b border-[#1C1917]/25 bg-transparent py-3 text-sm outline-none focus:border-[#1C1917]"
                  />
                  <button
                    type="submit"
                    className="w-full bg-[#1C1917] py-3.5 text-[12px] font-semibold uppercase tracking-[0.15em] text-white"
                  >
                    Continue with Email
                  </button>
                </form>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
