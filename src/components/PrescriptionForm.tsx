"use client";

import { AlertCircle, RotateCcw, Sparkles } from "lucide-react";
import { formatINR } from "@/lib/format";
import {
  calculateLensQuote,
  type LensOptionRule,
  type LensPricingConfig,
  type LensQuote,
} from "@/lib/shopify/lens-pricing";
import type { CartAttribute } from "@/lib/shopify/types";

export interface EyeRow {
  sph: string;
  cyl: string;
  axis: string;
  vision: string;
}

export interface PrescriptionData {
  noPower: boolean;
  rightDv: EyeRow;
  rightAdd: EyeRow;
  leftDv: EyeRow;
  leftAdd: EyeRow;
  // Structured lens selections driving Shopify-controlled pricing & compatibility
  material: string | null;
  design: string | null;
  coatings: string[];
}

export const EMPTY_EYE_ROW: EyeRow = { sph: "", cyl: "", axis: "", vision: "" };

export const EMPTY_PRESCRIPTION: PrescriptionData = {
  noPower: false,
  rightDv: { ...EMPTY_EYE_ROW },
  rightAdd: { ...EMPTY_EYE_ROW },
  leftDv: { ...EMPTY_EYE_ROW },
  leftAdd: { ...EMPTY_EYE_ROW },
  material: "CR 39",
  design: null,
  coatings: [],
};

function formatEyeRow(row: EyeRow): string {
  const parts: string[] = [];
  if (row.sph.trim()) parts.push(`SPH ${row.sph.trim()}`);
  if (row.cyl.trim()) parts.push(`CYL ${row.cyl.trim()}`);
  if (row.axis.trim()) parts.push(`AXIS ${row.axis.trim()}`);
  if (row.vision.trim()) parts.push(`VISION ${row.vision.trim()}`);
  return parts.join(", ");
}

export function prescriptionToAttributes(
  data: PrescriptionData,
  quote: LensQuote
): CartAttribute[] {
  const attrs: CartAttribute[] = [];

  if (data.noPower) {
    attrs.push({ key: "Power", value: "No Power (Zero Power)" });
    if (data.coatings.length) {
      attrs.push({ key: "Lens Coatings", value: data.coatings.join(", ") });
    }
    if (quote.total > 0) {
      attrs.push({ key: "Lens Add-on Total", value: formatINR(quote.total) });
    }
    if (quote.comboLabel) {
      attrs.push({ key: "Lens Bundle", value: quote.comboLabel });
    }
    return attrs;
  }

  if (data.material) attrs.push({ key: "Lens Material", value: data.material });
  if (data.design) attrs.push({ key: "Lens Design", value: data.design });
  if (data.coatings.length) {
    attrs.push({ key: "Lens Coatings", value: data.coatings.join(", ") });
  }
  if (quote.total > 0) {
    attrs.push({ key: "Lens Add-on Total", value: formatINR(quote.total) });
  }
  if (quote.comboLabel) {
    attrs.push({ key: "Lens Bundle", value: quote.comboLabel });
  }
  if (quote.highPowerApplied) {
    attrs.push({ key: "High Power", value: "Surcharge Applied" });
  }

  const rDv = formatEyeRow(data.rightDv);
  const rAdd = formatEyeRow(data.rightAdd);
  const lDv = formatEyeRow(data.leftDv);
  const lAdd = formatEyeRow(data.leftAdd);

  if (rDv) attrs.push({ key: "Right Eye D.V.", value: rDv });
  if (rAdd) attrs.push({ key: "Right Eye ADD.", value: rAdd });
  if (lDv) attrs.push({ key: "Left Eye D.V.", value: lDv });
  if (lAdd) attrs.push({ key: "Left Eye ADD.", value: lAdd });

  return attrs;
}

function EyeCardTable({
  title,
  dv,
  add,
  onChangeDv,
  onChangeAdd,
}: {
  title: string;
  dv: EyeRow;
  add: EyeRow;
  onChangeDv: (next: EyeRow) => void;
  onChangeAdd: (next: EyeRow) => void;
}) {
  const cellCls =
    "w-full bg-white px-1.5 py-2 text-center text-[13px] text-[#1C1917] outline-none placeholder:text-[#57534E]/45 focus:bg-[#f7f7f5] sm:text-xs";

  return (
    <div className="border border-[#1C1917]/25 bg-white">
      <div className="border-b border-[#1C1917]/25 bg-[#1C1917] px-3 py-1.5 text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-white">
        {title}
      </div>

      <table className="w-full border-collapse text-center">
        <thead>
          <tr className="border-b border-[#1C1917]/20 bg-[#f7f7f5] text-[10px] font-semibold uppercase tracking-[0.08em] text-[#1C1917]">
            <th className="w-11 border-r border-[#1C1917]/20 py-1.5" />
            <th className="border-r border-[#1C1917]/20 py-1.5">SPH</th>
            <th className="border-r border-[#1C1917]/20 py-1.5">CYL</th>
            <th className="border-r border-[#1C1917]/20 py-1.5">AXIS</th>
            <th className="py-1.5">VISION</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-[#1C1917]/20">
            <td className="border-r border-[#1C1917]/20 bg-[#f7f7f5] text-[10px] font-semibold uppercase tracking-[0.08em] text-[#1C1917]">
              D.V.
            </td>
            <td className="border-r border-[#1C1917]/20 p-0">
              <input
                value={dv.sph}
                onChange={(e) => onChangeDv({ ...dv, sph: e.target.value })}
                placeholder="-1.00"
                aria-label={`${title} D.V. SPH`}
                className={cellCls}
              />
            </td>
            <td className="border-r border-[#1C1917]/20 p-0">
              <input
                value={dv.cyl}
                onChange={(e) => onChangeDv({ ...dv, cyl: e.target.value })}
                placeholder="-0.50"
                aria-label={`${title} D.V. CYL`}
                className={cellCls}
              />
            </td>
            <td className="border-r border-[#1C1917]/20 p-0">
              <input
                value={dv.axis}
                onChange={(e) => onChangeDv({ ...dv, axis: e.target.value })}
                placeholder="90"
                aria-label={`${title} D.V. AXIS`}
                className={cellCls}
              />
            </td>
            <td className="p-0">
              <input
                value={dv.vision}
                onChange={(e) => onChangeDv({ ...dv, vision: e.target.value })}
                placeholder="6/6"
                aria-label={`${title} D.V. VISION`}
                className={cellCls}
              />
            </td>
          </tr>
          <tr>
            <td className="border-r border-[#1C1917]/20 bg-[#f7f7f5] text-[10px] font-semibold uppercase tracking-[0.08em] text-[#1C1917]">
              ADD.
            </td>
            <td className="border-r border-[#1C1917]/20 p-0">
              <input
                value={add.sph}
                onChange={(e) => onChangeAdd({ ...add, sph: e.target.value })}
                placeholder="+1.50"
                aria-label={`${title} ADD. SPH`}
                className={cellCls}
              />
            </td>
            <td className="border-r border-[#1C1917]/20 p-0">
              <input
                value={add.cyl}
                onChange={(e) => onChangeAdd({ ...add, cyl: e.target.value })}
                placeholder="—"
                aria-label={`${title} ADD. CYL`}
                className={cellCls}
              />
            </td>
            <td className="border-r border-[#1C1917]/20 p-0">
              <input
                value={add.axis}
                onChange={(e) => onChangeAdd({ ...add, axis: e.target.value })}
                placeholder="—"
                aria-label={`${title} ADD. AXIS`}
                className={cellCls}
              />
            </td>
            <td className="p-0">
              <input
                value={add.vision}
                onChange={(e) => onChangeAdd({ ...add, vision: e.target.value })}
                placeholder="N6"
                aria-label={`${title} ADD. VISION`}
                className={cellCls}
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function AdviceCheckbox({
  option,
  selected,
  disabledReason,
  onClick,
}: {
  option: LensOptionRule;
  selected: boolean;
  disabledReason?: string;
  onClick: () => void;
}) {
  const isDisabled = Boolean(disabledReason) && !selected;
  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={onClick}
      title={disabledReason || option.description}
      className={`flex items-center justify-between gap-2 border px-2.5 py-2 text-left transition-colors ${
        selected
          ? "border-[#1C1917] bg-[#1C1917] text-white"
          : isDisabled
          ? "cursor-not-allowed border-[#1C1917]/10 bg-[#f7f7f5]/60 text-[#57534E]/45 line-through"
          : "border-[#1C1917]/20 bg-white text-[#1C1917] hover:border-[#1C1917]"
      }`}
    >
      <span className="flex items-center gap-2">
        <span
          className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center border text-[9px] leading-none ${
            selected
              ? "border-white bg-white text-[#1C1917]"
              : "border-[#1C1917]/40 bg-transparent"
          }`}
        >
          {selected ? "✓" : ""}
        </span>
        <span className="text-[11px] font-semibold tracking-[0.02em]">
          {option.label}
        </span>
      </span>
      <span
        className={`shrink-0 text-[10px] font-medium ${
          selected ? "text-white/85" : isDisabled ? "text-[#57534E]/40" : "text-[#57534E]"
        }`}
      >
        {option.priceInr === 0 ? "Incl." : `+${formatINR(option.priceInr)}`}
      </span>
    </button>
  );
}

export function PrescriptionForm({
  pricing,
  value,
  onChange,
}: {
  pricing: LensPricingConfig;
  value: PrescriptionData;
  onChange: (next: PrescriptionData) => void;
}) {
  const quote = calculateLensQuote(
    pricing,
    {
      material: value.noPower ? null : value.material,
      design: value.noPower ? null : value.design,
      coatings: value.coatings,
    },
    value.noPower
      ? undefined
      : {
          rightDvSph: value.rightDv.sph,
          rightDvCyl: value.rightDv.cyl,
          leftDvSph: value.leftDv.sph,
          leftDvCyl: value.leftDv.cyl,
          rightAddSph: value.rightAdd.sph,
          leftAddSph: value.leftAdd.sph,
        }
  );

  const materials = pricing.options.filter((o) => o.axis === "material");
  const designs = pricing.options.filter((o) => o.axis === "design");
  const coatings = pricing.options.filter((o) => o.axis === "coating");

  const selectMaterial = (key: string) => {
    const nextMaterial = value.material === key ? null : key;
    const opt = pricing.options.find((o) => o.key === key);
    const nextDesign =
      nextMaterial && opt?.incompatibleWith?.includes(value.design || "")
        ? null
        : value.design;
    onChange({ ...value, material: nextMaterial, design: nextDesign });
  };

  const selectDesign = (key: string) => {
    const nextDesign = value.design === key ? null : key;
    const opt = pricing.options.find((o) => o.key === key);
    const nextMaterial =
      nextDesign && opt?.incompatibleWith?.includes(value.material || "")
        ? "CR 39"
        : value.material;
    onChange({ ...value, design: nextDesign, material: nextMaterial });
  };

  const toggleCoating = (key: string) => {
    if (value.coatings.includes(key)) {
      onChange({
        ...value,
        coatings: value.coatings.filter((c) => c !== key),
      });
      return;
    }
    const opt = pricing.options.find((o) => o.key === key);
    const cleaned = value.coatings.filter(
      (c) =>
        !opt?.incompatibleWith?.includes(c) &&
        !pricing.options.find((o) => o.key === c)?.incompatibleWith?.includes(key)
    );
    onChange({ ...value, coatings: [...cleaned, key] });
  };

  const activeConflicts = Object.entries(quote.disabledReasons).filter(
    ([, reason]) => reason.startsWith("Not compatible")
  );

  return (
    <div className="space-y-4 border-2 border-[#1C1917]/20 bg-[#f7f7f5] p-4 sm:p-5">
      {/* Card Header */}
      <div className="flex items-center justify-between border-b border-[#1C1917]/15 pb-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1C1917]">
            Lens Prescription Card
          </p>
          <p className="mt-0.5 text-[11px] text-[#57534E]">
            Rates synced from{" "}
            {pricing.source === "shopify" ? "Shopify Admin" : "store rate card"}
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onChange({
              ...EMPTY_PRESCRIPTION,
              rightDv: { ...EMPTY_EYE_ROW },
              rightAdd: { ...EMPTY_EYE_ROW },
              leftDv: { ...EMPTY_EYE_ROW },
              leftAdd: { ...EMPTY_EYE_ROW },
              coatings: [],
            })
          }
          className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E] hover:text-[#1C1917]"
        >
          <RotateCcw className="h-3 w-3" />
          Clear
        </button>
      </div>

      {/* With Power / No Power Toggle */}
      <div className="grid grid-cols-2 gap-1.5" role="tablist" aria-label="Lens power type">
        <button
          type="button"
          role="tab"
          aria-selected={!value.noPower}
          onClick={() => onChange({ ...value, noPower: false })}
          className={`border px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors ${
            !value.noPower
              ? "border-[#1C1917] bg-[#1C1917] text-white"
              : "border-[#1C1917]/20 bg-white text-[#57534E] hover:border-[#1C1917] hover:text-[#1C1917]"
          }`}
        >
          With Power
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={value.noPower}
          onClick={() => onChange({ ...value, noPower: true })}
          className={`border px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors ${
            value.noPower
              ? "border-[#1C1917] bg-[#1C1917] text-white"
              : "border-[#1C1917]/20 bg-white text-[#57534E] hover:border-[#1C1917] hover:text-[#1C1917]"
          }`}
        >
          No Power
        </button>
      </div>

      {/* Right Eye & Left Eye Prescription Tables — hidden when "No Power" is selected */}
      {!value.noPower ? (
        <div className="space-y-3">
          <EyeCardTable
            title="Right Eye"
            dv={value.rightDv}
            add={value.rightAdd}
            onChangeDv={(rightDv) => onChange({ ...value, rightDv })}
            onChangeAdd={(rightAdd) => onChange({ ...value, rightAdd })}
          />
          <EyeCardTable
            title="Left Eye"
            dv={value.leftDv}
            add={value.leftAdd}
            onChangeDv={(leftDv) => onChange({ ...value, leftDv })}
            onChangeAdd={(leftAdd) => onChange({ ...value, leftAdd })}
          />
        </div>
      ) : (
        <p className="border border-[#1C1917]/15 bg-white px-3 py-2.5 text-[11px] text-[#57534E]">
          No power (zero-power) lenses — just pick any coating options you&apos;d like below.
        </p>
      )}

      {/* ADVICE Section matching physical card checkboxes */}
      <div className="space-y-3 border-t border-[#1C1917]/15 pt-3.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1C1917]">
          {value.noPower ? "Coatings & Features" : "Advice"}
        </p>

        {!value.noPower && (
          <>
            <div>
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                Material (select one)
              </p>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                {materials.map((opt) => (
                  <AdviceCheckbox
                    key={opt.key}
                    option={opt}
                    selected={value.material === opt.key}
                    disabledReason={quote.disabledReasons[opt.key]}
                    onClick={() => selectMaterial(opt.key)}
                  />
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                Lens Type (select one)
              </p>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {designs.map((opt) => (
                  <AdviceCheckbox
                    key={opt.key}
                    option={opt}
                    selected={value.design === opt.key}
                    disabledReason={quote.disabledReasons[opt.key]}
                    onClick={() => selectDesign(opt.key)}
                  />
                ))}
              </div>
              {quote.needsMultifocalHint && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#70401F]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  ADD. entered — consider &ldquo;D&rdquo; Bifocal, Kryptok, Progressive, or Office Lens.
                </p>
              )}
            </div>
          </>
        )}

        <div>
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
            {value.noPower
              ? "Select optional coatings (combine compatible)"
              : "Coatings & Features (combine compatible)"}
          </p>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {coatings.map((opt) => (
              <AdviceCheckbox
                key={opt.key}
                option={opt}
                selected={value.coatings.includes(opt.key)}
                disabledReason={quote.disabledReasons[opt.key]}
                onClick={() => toggleCoating(opt.key)}
              />
            ))}
          </div>
        </div>

        {activeConflicts.length > 0 && (
          <p className="text-[11px] text-[#57534E]">
            Unavailable with current selection:{" "}
            {activeConflicts.map(([k, r]) => `${k} (${r.toLowerCase()})`).join(" · ")}
          </p>
        )}
      </div>

      {/* Live Itemized Rate Breakdown */}
      <div className="border-t border-[#1C1917]/15 pt-3">
        <div className="space-y-1.5 text-xs">
          {value.noPower && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#57534E]">No Power (Zero Power)</span>
              <span className="shrink-0 font-semibold text-[#1C1917]">Included</span>
            </div>
          )}
          {quote.breakdown.map((row) => (
            <div
              key={`${row.label}-${row.note || ""}`}
              className="flex items-center justify-between gap-2"
            >
              <span
                className={
                  row.amount < 0
                    ? "inline-flex items-center gap-1 font-semibold text-emerald-800"
                    : "text-[#57534E]"
                }
              >
                {row.amount < 0 && <Sparkles className="h-3 w-3" />}
                {row.label}
                {row.note && row.amount >= 0 ? ` (${row.note})` : ""}
              </span>
              <span
                className={`shrink-0 font-semibold ${
                  row.amount < 0 ? "text-emerald-800" : "text-[#1C1917]"
                }`}
              >
                {row.amount === 0
                  ? "Included"
                  : row.amount < 0
                  ? `−${formatINR(Math.abs(row.amount))}`
                  : `+${formatINR(row.amount)}`}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-2.5 flex items-baseline justify-between border-t border-[#1C1917]/10 pt-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1C1917]">
            Lens Total
          </span>
          <span className="font-serif text-xl font-semibold text-[#1C1917]">
            {quote.total === 0 ? "Included" : `+${formatINR(quote.total)}`}
          </span>
        </div>
      </div>
    </div>
  );
}
