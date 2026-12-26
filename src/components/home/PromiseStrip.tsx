import { Eye, RefreshCw, ShieldCheck, Truck } from "lucide-react";

const PILLARS = [
  { icon: RefreshCw, title: "14-Day Returns", text: "Easy exchanges on unworn frames." },
  { icon: ShieldCheck, title: "Warranty Support", text: "Dedicated hinge & lens care." },
  { icon: Eye, title: "Multi-Brand Authentic", text: "100% genuine frames & Rx lenses." },
  { icon: Truck, title: "Free Shipping", text: "Complimentary on orders over ₹2,000." },
];

export function PromiseStrip() {
  return (
    <section className="border-t border-[#1C1917]/10 bg-white py-12">
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-8 px-6 md:grid-cols-4 md:px-10">
        {PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex flex-col items-start gap-1.5">
              <Icon className="h-4 w-4 text-[#1C1917]" strokeWidth={1.6} />
              <h3 className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1C1917]">
                {item.title}
              </h3>
              <p className="text-xs font-normal text-[#57534E]">{item.text}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
