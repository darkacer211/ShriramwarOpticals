import {
  normalizeCollection,
  normalizeProduct,
  shopifyFetch,
  type RawCollectionNode,
  type RawProductNode,
} from "./client";
import { isShopifyConfigured } from "./config";
import { DEFAULT_FRAME_SHAPES, mockCollections, mockProducts } from "./mock-data";
import {
  GET_COLLECTION_PRODUCTS_QUERY,
  GET_COLLECTIONS_QUERY,
  GET_PRODUCT_BY_HANDLE_QUERY,
  GET_PRODUCTS_QUERY,
  SEARCH_PRODUCTS_QUERY,
} from "./queries";
import type { Collection, Product } from "./types";

export { getStorefrontStatus, isShopifyConfigured } from "./config";
export {
  calculateLensQuote,
  DEFAULT_LENS_PRICING,
  getLensPricingConfig,
} from "./lens-pricing";
export type * from "./lens-pricing";
export type * from "./types";

export async function getProducts(options?: {
  first?: number;
  sortKey?: "BEST_SELLING" | "CREATED_AT" | "PRICE" | "TITLE";
  reverse?: boolean;
}): Promise<Product[]> {
  if (!isShopifyConfigured()) {
    const items = [...mockProducts];
    if (options?.sortKey === "PRICE") {
      items.sort((a, b) => {
        const diff =
          Number(a.priceRange.minVariantPrice.amount) -
          Number(b.priceRange.minVariantPrice.amount);
        return options.reverse ? -diff : diff;
      });
    } else if (options?.sortKey === "TITLE") {
      items.sort((a, b) =>
        options.reverse
          ? b.title.localeCompare(a.title)
          : a.title.localeCompare(b.title)
      );
    }
    return options?.first ? items.slice(0, options.first) : items;
  }

  const data = await shopifyFetch<{
    products: { edges: { node: RawProductNode }[] };
  }>({
    query: GET_PRODUCTS_QUERY,
    variables: {
      first: options?.first ?? 24,
      sortKey: options?.sortKey ?? "BEST_SELLING",
      reverse: options?.reverse ?? false,
    },
    tags: ["products"],
  });

  return data.products.edges.map(({ node }) => normalizeProduct(node));
}

/**
 * Shopify-controlled frame shapes:
 * Reads unique `custom.frame_shape` metafields (and fallback productType/defaults)
 * so adding a new shape in Shopify Admin automatically updates the website.
 */
export async function getFrameShapes(): Promise<string[]> {
  try {
    const products = await getProducts({ first: 50 });
    const shapes = new Set<string>(DEFAULT_FRAME_SHAPES);
    for (const p of products) {
      if (p.specs.shape && p.specs.shape.trim()) {
        shapes.add(p.specs.shape.trim());
      }
    }
    return Array.from(shapes);
  } catch {
    return DEFAULT_FRAME_SHAPES;
  }
}

/**
 * Shopify-controlled brand list (uses native Shopify `vendor` field).
 */
export async function getBrands(): Promise<string[]> {
  try {
    const products = await getProducts({ first: 50 });
    const brands = new Set<string>();
    for (const p of products) {
      if (p.vendor && p.vendor.trim()) {
        brands.add(p.vendor.trim());
      }
    }
    return Array.from(brands).sort((a, b) => a.localeCompare(b));
  } catch {
    return [];
  }
}

export async function getProductByHandle(handle: string): Promise<Product | null> {
  if (!isShopifyConfigured()) {
    return mockProducts.find((p) => p.handle === handle) ?? null;
  }

  const data = await shopifyFetch<{ product: RawProductNode | null }>({
    query: GET_PRODUCT_BY_HANDLE_QUERY,
    variables: { handle },
    tags: ["products", `product-${handle}`],
  });

  return data.product ? normalizeProduct(data.product) : null;
}

export async function getCollections(first = 12): Promise<Collection[]> {
  if (!isShopifyConfigured()) {
    return mockCollections.slice(0, first);
  }

  const data = await shopifyFetch<{
    collections: { edges: { node: RawCollectionNode }[] };
  }>({
    query: GET_COLLECTIONS_QUERY,
    variables: { first },
    tags: ["collections"],
  });

  return data.collections.edges.map(({ node }) => normalizeCollection(node));
}

export async function getCollectionProducts(handle: string): Promise<{
  collection: Collection | null;
  products: Product[];
}> {
  if (!isShopifyConfigured()) {
    if (handle === "all") {
      return {
        collection: {
          id: "gid://shopify/Collection/all",
          handle: "all",
          title: "All Eyewear",
          description:
            "Curated multi-brand sunglasses, prescription eyeglasses, and BLU screen frames.",
          image: mockCollections[0].image,
        },
        products: mockProducts,
      };
    }
    const collection = mockCollections.find((c) => c.handle === handle) ?? null;
    if (!collection) return { collection: null, products: [] };
    const products = mockProducts.filter(
      (p) =>
        p.category === handle ||
        p.collections?.includes(handle) ||
        p.tags.some((t) => t.toLowerCase() === handle.toLowerCase()) ||
        p.audience.some((a) => a.toLowerCase() === handle.toLowerCase())
    );
    return { collection, products };
  }

  const data = await shopifyFetch<{
    collection: (RawCollectionNode & {
      products: { edges: { node: RawProductNode }[] };
    }) | null;
  }>({
    query: GET_COLLECTION_PRODUCTS_QUERY,
    variables: { handle, first: 24 },
    tags: ["collections", `collection-${handle}`],
  });

  if (!data.collection) return { collection: null, products: [] };
  return {
    collection: normalizeCollection(data.collection),
    products: data.collection.products.edges.map(({ node }) =>
      normalizeProduct(node)
    ),
  };
}

export async function searchProducts(query: string): Promise<Product[]> {
  const q = query.trim();
  if (!q) return [];

  if (!isShopifyConfigured()) {
    const term = q.toLowerCase();
    return mockProducts.filter(
      (p) =>
        p.vendor.toLowerCase().includes(term) ||
        p.title.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.productType.toLowerCase().includes(term) ||
        p.specs.material.toLowerCase().includes(term) ||
        p.specs.shape.toLowerCase().includes(term) ||
        p.tags.some((t) => t.toLowerCase().includes(term))
    );
  }

  const data = await shopifyFetch<{
    search: { edges: { node: RawProductNode }[] };
  }>({
    query: SEARCH_PRODUCTS_QUERY,
    variables: { query: q, first: 12 },
    cache: "no-store",
  });

  return data.search.edges.map(({ node }) => normalizeProduct(node));
}
