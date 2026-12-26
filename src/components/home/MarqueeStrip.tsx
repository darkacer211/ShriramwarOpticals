const ITEMS = [
  "Mazzucchelli Bio-Acetate",
  "Sabae Japanese Titanium",
  "Polarized Mineral Glass",
  "UV400 Optical Filtration",
  "Five-Barrel Tension Hinges",
  "Sculptural Minimalism",
  "Shopify Storefront Ready",
];

export function MarqueeStrip() {
  const repeated = [...ITEMS, ...ITEMS];

  return (
    <div className="overflow-hidden border-y border-[#1C1917]/10 bg-[#f5f4f1] py-4 text-[#1C1917]">
      <div className="animate-marquee flex items-center gap-12 whitespace-nowrap">
        {repeated.map((label, idx) => (
          <div
            key={`${label}-${idx}`}
            className="flex items-center gap-12 text-[13px] font-medium uppercase tracking-[0.26em]"
          >
            <span>{label}</span>
            <span className="h-1 w-1 rounded-full bg-[#57534E]" />
          </div>
        ))}
      </div>
    </div>
  );
}
