import { shopifyFetch } from "./client";
import { isShopifyConfigured } from "./config";
import { GET_LENS_PRICING_QUERY } from "./queries";

export type LensAxis = "material" | "design" | "coating";

export interface LensOptionRule {
  key: string;
  label: string;
  axis: LensAxis;
  priceInr: number;
  description?: string;
  enabled: boolean;
  /** Option keys that cannot be combined with this option */
  incompatibleWith?: string[];
  /** Optional Shopify variant ID for charging this exact add-on in live checkout */
  shopifyVariantId?: string;
}

export interface LensComboOverride {
  /** Sorted keys joined by '+', e.g. "ARC+Photochromic+Progressive" */
  comboKey: string;
  label: string;
  /** Flat total override in INR replacing sum of those options */
  overridePriceInr: number;
}

export interface LensPricingConfig {
  source: "shopify" | "default";
  currencyCode: string;
  options: LensOptionRule[];
  /** Optional flat rate overrides for specific lens combinations */
  comboOverrides: LensComboOverride[];
  /** Auto-applied when entered |SPH| > threshold or |CYL| > threshold */
  highPower: {
    enabled: boolean;
    sphThreshold: number;
    cylThreshold: number;
    surchargeInr: number;
  };
}

export const DEFAULT_LENS_PRICING: LensPricingConfig = {
  source: "default",
  currencyCode: "INR",
  options: [
    // ---- Material (choose one) ----
    {
      key: "CR 39",
      label: "CR 39",
      axis: "material",
      priceInr: 0,
      description: "Lightweight optical resin — included standard.",
      enabled: true,
    },
    {
      key: "Polycarbonate",
      label: "Polycarbonate",
      axis: "material",
      priceInr: 600,
      description: "Impact-resistant & thinner — ideal for rimless & active wear.",
      enabled: true,
    },
    {
      key: "Glass",
      label: "Glass",
      axis: "material",
      priceInr: 800,
      description: "Scratch-resistant mineral glass with crisp clarity.",
      enabled: true,
      incompatibleWith: ["Progressive", "Office Lens"],
    },

    // ---- Lens Design (choose one) ----
    {
      key: "Unifocal",
      label: "Unifocal",
      axis: "design",
      priceInr: 500,
      description: "Single-vision distance or reading lens.",
      enabled: true,
    },
    {
      key: '"D" Bifocal',
      label: '"D" Bifocal',
      axis: "design",
      priceInr: 1200,
      description: "Distinct D-segment for distance + near vision.",
      enabled: true,
    },
    {
      key: "Kryptok",
      label: "Kryptok",
      axis: "design",
      priceInr: 1400,
      description: "Round-segment classic bifocal lens.",
      enabled: true,
    },
    {
      key: "Progressive",
      label: "Progressive",
      axis: "design",
      priceInr: 2800,
      description: "Seamless no-line distance, intermediate & near vision.",
      enabled: true,
      incompatibleWith: ["Glass"],
    },
    {
      key: "Office Lens",
      label: "Office Lens",
      axis: "design",
      priceInr: 2200,
      description: "Wide near-to-desk workspace focal range.",
      enabled: true,
      incompatibleWith: ["Glass"],
    },

    // ---- Coatings & Features (multi-select compatible options) ----
    {
      key: "ARC",
      label: "ARC",
      axis: "coating",
      priceInr: 500,
      description: "Anti-reflective coating for glare-free clarity.",
      enabled: true,
    },
    {
      key: "Tint",
      label: "Tint",
      axis: "coating",
      priceInr: 400,
      description: "Fixed sun tint shade (cannot combine with Photochromic).",
      enabled: true,
      incompatibleWith: ["Photochromic"],
    },
    {
      key: "Photochromic",
      label: "Photochromic",
      axis: "coating",
      priceInr: 1800,
      description: "Clear indoors, darkens automatically in sunlight.",
      enabled: true,
      incompatibleWith: ["Tint", "Polarised"],
    },
    {
      key: "Polarised",
      label: "Polarised",
      axis: "coating",
      priceInr: 1600,
      description: "Blocks harsh horizontal glare from roads & water.",
      enabled: true,
      incompatibleWith: ["Photochromic"],
    },
  ],
  comboOverrides: [
    {
      comboKey: "ARC+Photochromic+Progressive",
      label: "Progressive + Photochromic + ARC Bundle",
      overridePriceInr: 4600, // Saves ₹500 vs ₹5,100
    },
    {
      comboKey: "ARC+Polarised+Unifocal",
      label: "Unifocal + Polarised + ARC Sun Bundle",
      overridePriceInr: 2300, // Saves ₹300 vs ₹2,600
    },
  ],
  highPower: {
    enabled: true,
    sphThreshold: 4.0,
    cylThreshold: 2.0,
    surchargeInr: 800,
  },
};

export interface RxNumericCheck {
  rightDvSph: string;
  rightDvCyl: string;
  leftDvSph: string;
  leftDvCyl: string;
  rightAddSph: string;
  leftAddSph: string;
}

export interface LensQuote {
  selectedKeys: string[];
  comboKey: string;
  breakdown: Array<{ label: string; amount: number; note?: string }>;
  subtotal: number;
  comboSavings: number;
  comboLabel: string | null;
  highPowerApplied: boolean;
  needsMultifocalHint: boolean;
  total: number;
  disabledReasons: Record<string, string>;
  shopifyVariantIds: string[];
}

function parsePower(raw: string): number {
  const num = Number.parseFloat(raw.replace(/[^\d.+-]/g, ""));
  return Number.isFinite(num) ? Math.abs(num) : 0;
}

export function buildComboKey(keys: string[]): string {
  return [...keys].sort((a, b) => a.localeCompare(b)).join("+");
}

/**
 * Evaluates all compatibility rules, combo bundle overrides, and high-power surcharges.
 */
export function calculateLensQuote(
  config: LensPricingConfig,
  selected: {
    material: string | null;
    design: string | null;
    coatings: string[];
  },
  rxCheck?: RxNumericCheck
): LensQuote {
  const optionMap = new Map(config.options.map((o) => [o.key, o]));

  const activeKeys: string[] = [];
  if (selected.material && optionMap.get(selected.material)?.enabled) {
    activeKeys.push(selected.material);
  }
  if (selected.design && optionMap.get(selected.design)?.enabled) {
    activeKeys.push(selected.design);
  }
  for (const c of selected.coatings) {
    if (optionMap.get(c)?.enabled && !activeKeys.includes(c)) {
      activeKeys.push(c);
    }
  }

  // Compute disabled reason for every option based on current selections
  const disabledReasons: Record<string, string> = {};
  for (const opt of config.options) {
    if (!opt.enabled) {
      disabledReasons[opt.key] = "Unavailable";
      continue;
    }
    if (activeKeys.includes(opt.key)) continue;

    for (const chosenKey of activeKeys) {
      const chosen = optionMap.get(chosenKey);
      if (
        chosen?.incompatibleWith?.includes(opt.key) ||
        opt.incompatibleWith?.includes(chosenKey)
      ) {
        disabledReasons[opt.key] = `Not compatible with ${chosenKey}`;
        break;
      }
    }
  }

  // High-power & ADD detection from actual prescription table entries
  let highPowerApplied = false;
  let needsMultifocalHint = false;
  if (rxCheck) {
    const maxSph = Math.max(
      parsePower(rxCheck.rightDvSph),
      parsePower(rxCheck.leftDvSph)
    );
    const maxCyl = Math.max(
      parsePower(rxCheck.rightDvCyl),
      parsePower(rxCheck.leftDvCyl)
    );
    const maxAdd = Math.max(
      parsePower(rxCheck.rightAddSph),
      parsePower(rxCheck.leftAddSph)
    );

    if (
      config.highPower.enabled &&
      (maxSph > config.highPower.sphThreshold ||
        maxCyl > config.highPower.cylThreshold) &&
      activeKeys.length > 0
    ) {
      highPowerApplied = true;
    }

    if (
      maxAdd > 0 &&
      selected.design !== '"D" Bifocal' &&
      selected.design !== "Kryptok" &&
      selected.design !== "Progressive" &&
      selected.design !== "Office Lens"
    ) {
      needsMultifocalHint = true;
    }
  }

  // Build itemized price breakdown
  const breakdown: Array<{ label: string; amount: number; note?: string }> = [];
  const shopifyVariantIds: string[] = [];
  let sum = 0;

  for (const key of activeKeys) {
    const opt = optionMap.get(key);
    if (!opt) continue;
    sum += opt.priceInr;
    if (opt.shopifyVariantId) shopifyVariantIds.push(opt.shopifyVariantId);
    breakdown.push({
      label: opt.label,
      amount: opt.priceInr,
      note: opt.priceInr === 0 ? "Included" : undefined,
    });
  }

  // Check if any Shopify-configured combo override matches active keys
  let comboSavings = 0;
  let comboLabel: string | null = null;
  let effectiveOptionTotal = sum;

  for (const combo of config.comboOverrides) {
    const required = combo.comboKey.split("+").map((s) => s.trim());
    const allSelected = required.every((req) => activeKeys.includes(req));
    if (!allSelected) continue;

    const reqSum = required.reduce(
      (acc, req) => acc + (optionMap.get(req)?.priceInr ?? 0),
      0
    );
    const savings = reqSum - combo.overridePriceInr;
    if (savings > comboSavings) {
      comboSavings = savings;
      comboLabel = combo.label;
      effectiveOptionTotal = sum - savings;
    }
  }

  if (comboSavings > 0 && comboLabel) {
    breakdown.push({
      label: comboLabel,
      amount: -comboSavings,
      note: "Combo Savings",
    });
  }

  if (highPowerApplied) {
    breakdown.push({
      label: "High-Power Custom Lens Surcharge",
      amount: config.highPower.surchargeInr,
      note: `|SPH| > ${config.highPower.sphThreshold} or |CYL| > ${config.highPower.cylThreshold}`,
    });
  }

  const total = Math.max(
    0,
    effectiveOptionTotal + (highPowerApplied ? config.highPower.surchargeInr : 0)
  );

  return {
    selectedKeys: activeKeys,
    comboKey: buildComboKey(activeKeys),
    breakdown,
    subtotal: sum,
    comboSavings,
    comboLabel,
    highPowerApplied,
    needsMultifocalHint,
    total,
    disabledReasons,
    shopifyVariantIds,
  };
}

/**
 * Loads live lens pricing & compatibility rules from Shopify Metaobject
 * (`type: "lens_pricing_config"`, field `config_json`) when Shopify is connected.
 * Falls back cleanly to `DEFAULT_LENS_PRICING` if unset or offline.
 */
interface RawMetaobjectResponse {
  metaobjects: {
    edges: Array<{
      node: {
        handle: string;
        fields: Array<{ key: string; value: string | null }>;
      };
    }>;
  };
}

export async function getLensPricingConfig(): Promise<LensPricingConfig> {
  if (!isShopifyConfigured()) {
    return DEFAULT_LENS_PRICING;
  }

  try {
    const data = await shopifyFetch<RawMetaobjectResponse>({
      query: GET_LENS_PRICING_QUERY,
      tags: ["lens-pricing", "products"],
      revalidate: 60,
    });

    const node = data.metaobjects?.edges?.[0]?.node;
    const jsonField = node?.fields?.find((f) => f.key === "config_json")?.value;
    if (!jsonField) return DEFAULT_LENS_PRICING;

    const parsed = JSON.parse(jsonField) as Partial<LensPricingConfig>;
    if (!Array.isArray(parsed.options) || parsed.options.length === 0) {
      return DEFAULT_LENS_PRICING;
    }

    return {
      source: "shopify",
      currencyCode: parsed.currencyCode || "INR",
      options: parsed.options,
      comboOverrides: Array.isArray(parsed.comboOverrides)
        ? parsed.comboOverrides
        : DEFAULT_LENS_PRICING.comboOverrides,
      highPower: parsed.highPower || DEFAULT_LENS_PRICING.highPower,
    };
  } catch {
    return DEFAULT_LENS_PRICING;
  }
}
