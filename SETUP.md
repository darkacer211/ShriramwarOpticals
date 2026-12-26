# SOLIS Eyewear — Headless Shopify Setup Guide

This storefront runs on **Next.js (App Router) + TypeScript + Tailwind CSS v4**, with **Lenis** smooth scrolling, **Framer Motion** scroll-linked animations, **GSAP ScrollTrigger**, and a full **Shopify Storefront GraphQL API** layer.

Out of the box, it runs in **Demo Catalog** mode using curated mock sunglasses data and a cookie-backed shopping bag. The moment you add your Shopify credentials to `.env.local`, every page—collections, products, search, cart, and hosted Shopify checkout—switches live with zero code changes.

---

## 1. Local Development

```bash
npm run dev
```

Open `http://localhost:3000`.

---

## 2. Connect Your Live Shopify Store (Step by Step)

1. **Create or open a Shopify Store** (or a free Shopify Partner Development store).
2. In **Shopify Admin**, go to **Sales channels → Headless** (install the free *Headless* channel from the Shopify App Store if you don't see it).
3. Click **Add storefront** → create a storefront → copy your:
   - Store domain (`your-store.myshopify.com`)
   - **Public** Storefront API access token (or **Private** token — preferred for server-side requests)
4. Ensure these Storefront API permissions are enabled:
   - `unauthenticated_read_product_listings`
   - `unauthenticated_read_product_inventory`
   - `unauthenticated_read_product_tags`
   - `unauthenticated_read_collection_listings`
   - `unauthenticated_write_checkouts`
   - `unauthenticated_read_checkouts`
   - `unauthenticated_write_customers` *(optional, for accounts later)*
5. Copy `.env.example` to `.env.local` and fill in your values:

```env
NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN=your_public_token_here
# Or server-only private token (preferred):
# SHOPIFY_STOREFRONT_PRIVATE_TOKEN=shpat_or_private_storefront_token
SHOPIFY_API_VERSION=2025-10
```

6. Restart `npm run dev`. Check the footer badge—it will flip from **`Shopify Ready · Demo Catalog`** to **`Shopify Live · your-store.myshopify.com`**.

> **Security note:** Never use a Shopify **Admin** API token in the storefront. Only use a **Storefront** API token, and never commit `.env.local`.

---

## 3. Optional Shopify Product Metafields

The storefront automatically reads these optional product metafields (namespace `custom`) when present, and falls back gracefully if omitted:

| Namespace & Key | Example Value |
| --- | --- |
| `custom.frame_shape` | `Aviator`, `Rectangular`, `Geometric`, `Shield` |
| `custom.material` | `8mm Mazzucchelli Bio-Acetate` |
| `custom.lens_type` | `Polarized Mineral Glass` |
| `custom.dimensions` | `52 □ 20 - 145` |
| `custom.weight_g` | `34` |
| `custom.polarized` | `true` |
| `custom.uv_protection` | `UV400 (100% UVA/UVB)` |
| `custom.origin` | `Milan, Italy` |

---

## 4. Customizing Your Brand

- Brand name, tagline, nav links, email, currency fallback: **`src/lib/site.ts`**
- Theme colors & fonts: **`src/app/globals.css`** and **`src/app/layout.tsx`**
- Photography assets: **`public/images/`**
- Scroll-animation chapters: **`src/components/home/`**
- Webhook revalidation endpoint: **`POST /api/revalidate?secret=YOUR_SECRET`**
