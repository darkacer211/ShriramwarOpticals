import type { StorefrontStatus } from "./types";

const rawDomain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN?.trim() || "";
const privateToken = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN?.trim() || "";
const publicToken =
  process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN?.trim() || "";

export const SHOPIFY_API_VERSION =
  process.env.SHOPIFY_API_VERSION?.trim() || "2025-10";

export const SHOPIFY_DOMAIN = rawDomain
  .replace(/^https?:\/\//, "")
  .replace(/\/+$/, "");

export const isPlaceholderDomain =
  !SHOPIFY_DOMAIN || SHOPIFY_DOMAIN === "your-store.myshopify.com";

export function isShopifyConfigured(): boolean {
  return !isPlaceholderDomain && Boolean(privateToken || publicToken);
}

export function getShopifyEndpoint(): string {
  return `https://${SHOPIFY_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;
}

export function getShopifyHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (privateToken) {
    headers["Shopify-Storefront-Private-Token"] = privateToken;
  } else if (publicToken) {
    headers["X-Shopify-Storefront-Access-Token"] = publicToken;
  }
  return headers;
}

export function getStorefrontStatus(): StorefrontStatus {
  return {
    mode: isShopifyConfigured() ? "live" : "demo",
    domain: isPlaceholderDomain ? null : SHOPIFY_DOMAIN,
    apiVersion: SHOPIFY_API_VERSION,
  };
}
