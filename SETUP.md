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

## 4. Shopify-Controlled Lens Rates & Combinations

You can update every lens price, enable/disable options, set compatibility rules, add combo bundle discounts, and adjust high-power surcharges directly in **Shopify Admin** with zero code changes:

1. Go to **Settings → Custom data → Metaobjects → Add definition**.
2. Name it **`Lens Pricing Config`** with **Type**: `lens_pricing_config` (turn on **Storefront API access**).
3. Add one field:
   - Name: `Config JSON`
   - Key: `config_json`
   - Type: **JSON**
4. Go to **Content → Metaobjects → Lens Pricing Config → Add entry** and paste a JSON config matching `src/lib/shopify/lens-pricing.ts`:

```json
{
  "currencyCode": "INR",
  "options": [
    { "key": "CR 39", "label": "CR 39", "axis": "material", "priceInr": 0, "enabled": true },
    { "key": "Polycarbonate", "label": "Polycarbonate", "axis": "material", "priceInr": 600, "enabled": true },
    { "key": "Glass", "label": "Glass", "axis": "material", "priceInr": 800, "enabled": true, "incompatibleWith": ["Progressive", "Office Lens"] },
    { "key": "Unifocal", "label": "Unifocal", "axis": "design", "priceInr": 500, "enabled": true },
    { "key": "\"D\" Bifocal", "label": "\"D\" Bifocal", "axis": "design", "priceInr": 1200, "enabled": true },
    { "key": "Kryptok", "label": "Kryptok", "axis": "design", "priceInr": 1400, "enabled": true },
    { "key": "Progressive", "label": "Progressive", "axis": "design", "priceInr": 2800, "enabled": true, "incompatibleWith": ["Glass"] },
    { "key": "Office Lens", "label": "Office Lens", "axis": "design", "priceInr": 2200, "enabled": true, "incompatibleWith": ["Glass"] },
    { "key": "ARC", "label": "ARC", "axis": "coating", "priceInr": 500, "enabled": true },
    { "key": "Tint", "label": "Tint", "axis": "coating", "priceInr": 400, "enabled": true, "incompatibleWith": ["Photochromic"] },
    { "key": "Photochromic", "label": "Photochromic", "axis": "coating", "priceInr": 1800, "enabled": true, "incompatibleWith": ["Tint", "Polarised"] },
    { "key": "Polarised", "label": "Polarised", "axis": "coating", "priceInr": 1600, "enabled": true, "incompatibleWith": ["Photochromic"] }
  ],
  "comboOverrides": [
    { "comboKey": "ARC+Photochromic+Progressive", "label": "Progressive + Photochromic + ARC Bundle", "overridePriceInr": 4600 },
    { "comboKey": "ARC+Polarised+Unifocal", "label": "Unifocal + Polarised + ARC Sun Bundle", "overridePriceInr": 2300 }
  ],
  "highPower": { "enabled": true, "sphThreshold": 4.0, "cylThreshold": 2.0, "surchargeInr": 800 }
}
```

Whenever you save the entry in Shopify Admin, the storefront picks up your updated prices and rules automatically within 60 seconds (or immediately via `POST /api/revalidate`).

---

## 5. Customizing Your Brand

- Brand name, tagline, nav links, email, currency fallback: **`src/lib/site.ts`**
- Theme colors & fonts: **`src/app/globals.css`** and **`src/app/layout.tsx`**
- Photography assets: **`public/images/`**
- Scroll-animation chapters: **`src/components/home/`**
- Webhook revalidation endpoint: **`POST /api/revalidate?secret=YOUR_SECRET`**
