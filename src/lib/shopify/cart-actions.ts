"use server";

import { cookies } from "next/headers";
import { siteConfig } from "@/lib/site";
import { shopifyFetch } from "./client";
import { isShopifyConfigured } from "./config";
import { mockProducts } from "./mock-data";
import {
  ADD_TO_CART_MUTATION,
  CREATE_CART_MUTATION,
  REMOVE_CART_LINES_MUTATION,
  UPDATE_CART_DISCOUNT_CODES_MUTATION,
  UPDATE_CART_LINES_MUTATION,
  UPDATE_CART_NOTE_MUTATION,
} from "./mutations";
import { GET_CART_QUERY } from "./queries";
import type { Cart, CartAttribute, CartLine, Money } from "./types";

const CART_COOKIE = "solis_cart_id";
const DEMO_CART_COOKIE = "solis_demo_cart";

const DEMO_PROMOS: Record<string, number> = {
  SOLIS10: 0.1,
  FIRST15: 0.15,
  PASS20: 0.2,
};

interface RawCart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  note?: string;
  discountCodes?: Array<{ code: string; applicable: boolean }>;
  cost: {
    subtotalAmount: Money;
    totalAmount: Money;
    totalTaxAmount?: Money | null;
  };
  lines: { edges: { node: CartLine }[] };
}

function normalizeCart(raw: RawCart): Cart {
  return {
    id: raw.id,
    checkoutUrl: raw.checkoutUrl,
    totalQuantity: raw.totalQuantity,
    note: raw.note,
    discountCodes: raw.discountCodes,
    cost: raw.cost,
    lines: raw.lines.edges.map((e) => e.node),
    isDemo: false,
  };
}

interface DemoCartItem {
  variantId: string;
  quantity: number;
  attributes?: CartAttribute[];
  lensAddonPrice?: number;
}

interface DemoCartState {
  items: DemoCartItem[];
  note?: string;
  discountCode?: string;
}

function buildDemoCart(state: DemoCartState): Cart {
  const lines: CartLine[] = [];
  let subtotal = 0;
  let totalQuantity = 0;

  for (const item of state.items) {
    for (const product of mockProducts) {
      const variant = product.variants.find((v) => v.id === item.variantId);
      if (!variant) continue;
      const basePrice = Number.parseFloat(variant.price.amount);
      const unitPrice = basePrice + (item.lensAddonPrice ?? 0);
      const lineTotal = unitPrice * item.quantity;
      subtotal += lineTotal;
      totalQuantity += item.quantity;
      lines.push({
        id: `demo-line-${variant.id}`,
        quantity: item.quantity,
        attributes: item.attributes,
        cost: {
          totalAmount: {
            amount: lineTotal.toFixed(2),
            currencyCode: variant.price.currencyCode,
          },
        },
        merchandise: {
          id: variant.id,
          title: variant.title,
          selectedOptions: variant.selectedOptions,
          price: {
            amount: unitPrice.toFixed(2),
            currencyCode: variant.price.currencyCode,
          },
          image: variant.image || product.featuredImage,
          product: {
            id: product.id,
            handle: product.handle,
            title: product.title,
            productType: product.productType,
          },
        },
      });
    }
  }

  const normalizedCode = state.discountCode?.trim().toUpperCase();
  const discountRate = normalizedCode ? DEMO_PROMOS[normalizedCode] ?? 0 : 0;
  const total = Math.max(0, subtotal * (1 - discountRate));

  return {
    id: "demo-cart",
    checkoutUrl: "#demo-checkout",
    totalQuantity,
    note: state.note || "",
    discountCodes: normalizedCode
      ? [{ code: normalizedCode, applicable: discountRate > 0 }]
      : [],
    cost: {
      subtotalAmount: {
        amount: subtotal.toFixed(2),
        currencyCode: siteConfig.currency,
      },
      totalAmount: {
        amount: total.toFixed(2),
        currencyCode: siteConfig.currency,
      },
      totalTaxAmount: null,
    },
    lines,
    isDemo: true,
  };
}

async function readDemoState(): Promise<DemoCartState> {
  const store = await cookies();
  const raw = store.get(DEMO_CART_COOKIE)?.value;
  if (!raw) return { items: [] };
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return { items: parsed };
    return {
      items: Array.isArray(parsed?.items) ? parsed.items : [],
      note: typeof parsed?.note === "string" ? parsed.note : "",
      discountCode:
        typeof parsed?.discountCode === "string" ? parsed.discountCode : "",
    };
  } catch {
    return { items: [] };
  }
}

async function writeDemoState(state: DemoCartState): Promise<Cart> {
  const store = await cookies();
  store.set(DEMO_CART_COOKIE, JSON.stringify(state), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  return buildDemoCart(state);
}

export async function getCart(): Promise<Cart> {
  if (!isShopifyConfigured()) {
    return buildDemoCart(await readDemoState());
  }

  const store = await cookies();
  const cartId = store.get(CART_COOKIE)?.value;
  if (!cartId) return buildDemoCart({ items: [] });

  try {
    const data = await shopifyFetch<{ cart: RawCart | null }>({
      query: GET_CART_QUERY,
      variables: { cartId },
      cache: "no-store",
    });
    if (!data.cart) return buildDemoCart({ items: [] });
    return normalizeCart(data.cart);
  } catch {
    return buildDemoCart({ items: [] });
  }
}

export async function addToCart(
  variantId: string,
  quantity = 1,
  options?: { attributes?: CartAttribute[]; lensAddonPrice?: number }
): Promise<Cart> {
  const safeQty = Math.max(1, Math.min(20, Math.floor(quantity)));

  if (!isShopifyConfigured()) {
    const state = await readDemoState();
    const existing = state.items.find((i) => i.variantId === variantId);
    if (existing) {
      existing.quantity += safeQty;
      if (options?.attributes) existing.attributes = options.attributes;
      if (typeof options?.lensAddonPrice === "number") {
        existing.lensAddonPrice = options.lensAddonPrice;
      }
    } else {
      state.items.push({
        variantId,
        quantity: safeQty,
        attributes: options?.attributes,
        lensAddonPrice: options?.lensAddonPrice,
      });
    }
    return writeDemoState(state);
  }

  const store = await cookies();
  let cartId = store.get(CART_COOKIE)?.value;
  const lineInput = {
    merchandiseId: variantId,
    quantity: safeQty,
    ...(options?.attributes?.length ? { attributes: options.attributes } : {}),
  };

  if (!cartId) {
    const created = await shopifyFetch<{
      cartCreate: { cart: RawCart; userErrors: { message: string }[] };
    }>({
      query: CREATE_CART_MUTATION,
      variables: { lineItems: [lineInput] },
      cache: "no-store",
    });

    if (created.cartCreate.userErrors.length) {
      throw new Error(created.cartCreate.userErrors[0].message);
    }

    cartId = created.cartCreate.cart.id;
    store.set(CART_COOKIE, cartId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
    return normalizeCart(created.cartCreate.cart);
  }

  const updated = await shopifyFetch<{
    cartLinesAdd: { cart: RawCart; userErrors: { message: string }[] };
  }>({
    query: ADD_TO_CART_MUTATION,
    variables: { cartId, lines: [lineInput] },
    cache: "no-store",
  });

  if (updated.cartLinesAdd.userErrors.length) {
    throw new Error(updated.cartLinesAdd.userErrors[0].message);
  }

  return normalizeCart(updated.cartLinesAdd.cart);
}

export async function updateCartLine(
  lineId: string,
  quantity: number
): Promise<Cart> {
  if (!isShopifyConfigured()) {
    const state = await readDemoState();
    const variantId = lineId.replace(/^demo-line-/, "");
    state.items =
      quantity <= 0
        ? state.items.filter((i) => i.variantId !== variantId)
        : state.items.map((i) =>
            i.variantId === variantId
              ? { ...i, quantity: Math.min(20, Math.floor(quantity)) }
              : i
          );
    return writeDemoState(state);
  }

  const store = await cookies();
  const cartId = store.get(CART_COOKIE)?.value;
  if (!cartId) return buildDemoCart({ items: [] });

  if (quantity <= 0) return removeCartLine(lineId);

  const data = await shopifyFetch<{
    cartLinesUpdate: { cart: RawCart; userErrors: { message: string }[] };
  }>({
    query: UPDATE_CART_LINES_MUTATION,
    variables: {
      cartId,
      lines: [{ id: lineId, quantity: Math.min(20, Math.floor(quantity)) }],
    },
    cache: "no-store",
  });

  if (data.cartLinesUpdate.userErrors.length) {
    throw new Error(data.cartLinesUpdate.userErrors[0].message);
  }

  return normalizeCart(data.cartLinesUpdate.cart);
}

export async function removeCartLine(lineId: string): Promise<Cart> {
  if (!isShopifyConfigured()) {
    const state = await readDemoState();
    const variantId = lineId.replace(/^demo-line-/, "");
    state.items = state.items.filter((i) => i.variantId !== variantId);
    return writeDemoState(state);
  }

  const store = await cookies();
  const cartId = store.get(CART_COOKIE)?.value;
  if (!cartId) return buildDemoCart({ items: [] });

  const data = await shopifyFetch<{
    cartLinesRemove: { cart: RawCart; userErrors: { message: string }[] };
  }>({
    query: REMOVE_CART_LINES_MUTATION,
    variables: { cartId, lineIds: [lineId] },
    cache: "no-store",
  });

  if (data.cartLinesRemove.userErrors.length) {
    throw new Error(data.cartLinesRemove.userErrors[0].message);
  }

  return normalizeCart(data.cartLinesRemove.cart);
}

export async function applyDiscountCode(code: string): Promise<Cart> {
  const cleaned = code.trim().toUpperCase();
  if (!isShopifyConfigured()) {
    const state = await readDemoState();
    state.discountCode = cleaned;
    return writeDemoState(state);
  }

  const store = await cookies();
  const cartId = store.get(CART_COOKIE)?.value;
  if (!cartId) return buildDemoCart({ items: [] });

  const data = await shopifyFetch<{
    cartDiscountCodesUpdate: { cart: RawCart; userErrors: { message: string }[] };
  }>({
    query: UPDATE_CART_DISCOUNT_CODES_MUTATION,
    variables: { cartId, discountCodes: cleaned ? [cleaned] : [] },
    cache: "no-store",
  });

  if (data.cartDiscountCodesUpdate.userErrors.length) {
    throw new Error(data.cartDiscountCodesUpdate.userErrors[0].message);
  }

  return normalizeCart(data.cartDiscountCodesUpdate.cart);
}

export async function updateCartNote(note: string): Promise<Cart> {
  if (!isShopifyConfigured()) {
    const state = await readDemoState();
    state.note = note.slice(0, 300);
    return writeDemoState(state);
  }

  const store = await cookies();
  const cartId = store.get(CART_COOKIE)?.value;
  if (!cartId) return buildDemoCart({ items: [] });

  const data = await shopifyFetch<{
    cartNoteUpdate: { cart: RawCart; userErrors: { message: string }[] };
  }>({
    query: UPDATE_CART_NOTE_MUTATION,
    variables: { cartId, note: note.slice(0, 300) },
    cache: "no-store",
  });

  if (data.cartNoteUpdate.userErrors.length) {
    throw new Error(data.cartNoteUpdate.userErrors[0].message);
  }

  return normalizeCart(data.cartNoteUpdate.cart);
}
