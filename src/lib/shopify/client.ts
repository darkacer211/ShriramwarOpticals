import {
  getShopifyEndpoint,
  getShopifyHeaders,
  isShopifyConfigured,
} from "./config";
import type { Collection, Product, ShopifyImage } from "./types";

interface ShopifyResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

export async function shopifyFetch<T>({
  query,
  variables,
  cache = "force-cache",
  revalidate = 60,
  tags,
}: {
  query: string;
  variables?: Record<string, unknown>;
  cache?: RequestCache;
  revalidate?: number | false;
  tags?: string[];
}): Promise<T> {
  if (!isShopifyConfigured()) {
    throw new Error("Shopify Storefront API is not configured.");
  }

  const nextOptions: { revalidate?: number | false; tags?: string[] } = {};
  if (revalidate !== false && cache !== "no-store") {
    nextOptions.revalidate = revalidate;
  }
  if (tags?.length) {
    nextOptions.tags = tags;
  }

  const res = await fetch(getShopifyEndpoint(), {
    method: "POST",
    headers: getShopifyHeaders(),
    body: JSON.stringify({ query, variables }),
    ...(cache === "no-store" ? { cache: "no-store" } : { next: nextOptions }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Shopify API HTTP ${res.status}: ${body.slice(0, 300)}`);
  }

  const json = (await res.json()) as ShopifyResponse<T>;
  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join("; "));
  }
  if (!json.data) {
    throw new Error("Shopify API returned empty data.");
  }
  return json.data;
}

interface RawMetafield {
  value?: string | null;
}

interface RawVariantNode {
  id: string;
  title: string;
  availableForSale: boolean;
  selectedOptions: { name: string; value: string }[];
  price: { amount: string; currencyCode: string };
  compareAtPrice?: { amount: string; currencyCode: string } | null;
  image?: ShopifyImage | null;
}

export interface RawProductNode {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml: string;
  vendor: string;
  productType: string;
  tags: string[];
  availableForSale: boolean;
  featuredImage?: ShopifyImage | null;
  images: { edges: { node: ShopifyImage }[] };
  options: { id: string; name: string; values: string[] }[];
  priceRange: {
    minVariantPrice: { amount: string; currencyCode: string };
    maxVariantPrice: { amount: string; currencyCode: string };
  };
  compareAtPriceRange?: {
    maxVariantPrice: { amount: string; currencyCode: string };
  };
  variants: { edges: { node: RawVariantNode }[] };
  shape?: RawMetafield | null;
  material?: RawMetafield | null;
  lens?: RawMetafield | null;
  dimensions?: RawMetafield | null;
  weight?: RawMetafield | null;
  polarized?: RawMetafield | null;
  uvProtection?: RawMetafield | null;
  origin?: RawMetafield | null;
}

const FALLBACK_IMAGE: ShopifyImage = {
  url: "/images/product-acetate.jpg",
  altText: "SOLIS eyewear",
  width: 900,
  height: 1200,
};

function parseDimensions(raw?: string | null) {
  if (!raw) {
    return {
      dimensions: "52 □ 20 - 145",
      lensWidthMm: 52,
      bridgeMm: 20,
      templeMm: 145,
    };
  }
  const nums = raw.match(/\d+/g)?.map(Number) || [];
  return {
    dimensions: raw,
    lensWidthMm: nums[0] || 52,
    bridgeMm: nums[1] || 20,
    templeMm: nums[2] || 145,
  };
}

function inferCategory(tags: string[], productType: string) {
  const lower = [...tags, productType].map((s) => s.toLowerCase()).join(" ");
  if (lower.includes("blu") || lower.includes("screen")) return "screen" as const;
  if (lower.includes("eyeglass") || lower.includes("prescription"))
    return "eyeglasses" as const;
  return "sunglasses" as const;
}

function inferAudience(tags: string[]) {
  const lower = tags.map((t) => t.toLowerCase());
  const aud: ("Men" | "Women" | "Kids" | "Unisex")[] = [];
  if (lower.includes("men")) aud.push("Men");
  if (lower.includes("women")) aud.push("Women");
  if (lower.includes("kids")) aud.push("Kids");
  if (aud.length === 0) aud.push("Men", "Women", "Unisex");
  return aud;
}

export function normalizeProduct(node: RawProductNode): Product {
  const images = node.images?.edges?.map((e) => e.node) || [];
  const featuredImage = node.featuredImage || images[0] || FALLBACK_IMAGE;
  const dims = parseDimensions(node.dimensions?.value);
  const weightVal = Number.parseFloat(node.weight?.value || "");

  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    subtitle: node.productType || "Optical Frame",
    description: node.description,
    descriptionHtml: node.descriptionHtml,
    vendor: node.vendor,
    productType: node.productType || "Sunglasses",
    category: inferCategory(node.tags || [], node.productType || ""),
    audience: inferAudience(node.tags || []),
    rating: 4.8,
    reviewCount: 96,
    tags: node.tags || [],
    availableForSale: node.availableForSale,
    featuredImage,
    images: images.length ? images : [featuredImage],
    options: node.options || [],
    variants: (node.variants?.edges || []).map(({ node: v }) => ({
      ...v,
      image: v.image || featuredImage,
    })),
    priceRange: node.priceRange,
    compareAtPriceRange: node.compareAtPriceRange,
    specs: {
      shape: node.shape?.value || node.productType || "Architectural",
      material: node.material?.value || "Italian Bio-Acetate",
      lens: node.lens?.value || "Polarized CR-39",
      ...dims,
      weightGrams: Number.isFinite(weightVal) ? weightVal : 28,
      uvProtection: node.uvProtection?.value || "UV400 (100% UVA/UVB)",
      polarized:
        node.polarized?.value !== "false" && node.polarized?.value !== "0",
      origin: node.origin?.value || "Milan / Sabae",
      fit: dims.lensWidthMm <= 49 ? "Narrow" : dims.lensWidthMm >= 54 ? "Wide" : "Medium",
      rimType: "Full Rim",
    },
    isNew: node.tags.some((t) => t.toLowerCase() === "new"),
    isFeatured: node.tags.some((t) =>
      ["featured", "bestseller", "campaign"].includes(t.toLowerCase())
    ),
    isBestseller: node.tags.some((t) => t.toLowerCase() === "bestseller"),
  };
}

export interface RawCollectionNode {
  id: string;
  handle: string;
  title: string;
  description: string;
  image?: ShopifyImage | null;
}

export function normalizeCollection(node: RawCollectionNode): Collection {
  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    description: node.description || "Curated eyewear collection.",
    image: node.image || FALLBACK_IMAGE,
  };
}
