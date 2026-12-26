export interface Money {
  amount: string;
  currencyCode: string;
}

export interface ShopifyImage {
  url: string;
  altText: string | null;
  width?: number;
  height?: number;
}

export interface SelectedOption {
  name: string;
  value: string;
}

export interface ProductVariant {
  id: string;
  title: string;
  availableForSale: boolean;
  quantityAvailable?: number;
  selectedOptions: SelectedOption[];
  price: Money;
  compareAtPrice?: Money | null;
  image?: ShopifyImage | null;
  swatchHex?: string;
  lensTintHex?: string;
}

export type FrameFit = "Narrow" | "Medium" | "Wide";
export type ProductCategory = "sunglasses" | "eyeglasses" | "screen";
export type WearerAudience = "Men" | "Women" | "Kids" | "Unisex";

export interface LensPackage {
  id: string;
  label: string;
  description: string;
  priceAdd: number;
  badge?: string;
}

export interface EyewearSpecs {
  shape: string;
  material: string;
  lens: string;
  dimensions: string;
  lensWidthMm: number;
  bridgeMm: number;
  templeMm: number;
  weightGrams: number;
  uvProtection: string;
  polarized: boolean;
  origin: string;
  fit: FrameFit;
  rimType?: "Full Rim" | "Half Rim" | "Rimless";
}

export interface Product {
  id: string;
  handle: string;
  title: string;
  subtitle?: string;
  description: string;
  descriptionHtml: string;
  vendor: string; // Eyewear brand name (searchable & filterable, Shopify-native)
  productType: string;
  category: ProductCategory;
  audience: WearerAudience[];
  rating: number;
  reviewCount: number;
  tags: string[];
  availableForSale: boolean;
  featuredImage: ShopifyImage;
  images: ShopifyImage[];
  options: {
    id: string;
    name: string;
    values: string[];
  }[];
  variants: ProductVariant[];
  priceRange: {
    minVariantPrice: Money;
    maxVariantPrice: Money;
  };
  compareAtPriceRange?: {
    maxVariantPrice: Money;
  };
  specs: EyewearSpecs;
  collections?: string[];
  isNew?: boolean;
  isFeatured?: boolean;
  isBestseller?: boolean;
}

export interface Collection {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: ShopifyImage;
  eyebrow?: string;
}

export interface CartAttribute {
  key: string;
  value: string;
}

export interface CartLine {
  id: string;
  quantity: number;
  attributes?: CartAttribute[];
  cost: {
    totalAmount: Money;
  };
  merchandise: {
    id: string;
    title: string;
    selectedOptions: SelectedOption[];
    price: Money;
    image: ShopifyImage;
    product: {
      id: string;
      handle: string;
      title: string;
      productType: string;
      vendor?: string;
    };
  };
}

export interface CartDiscountCode {
  code: string;
  applicable: boolean;
}

export interface Cart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  note?: string;
  discountCodes?: CartDiscountCode[];
  cost: {
    subtotalAmount: Money;
    totalAmount: Money;
    totalTaxAmount?: Money | null;
  };
  lines: CartLine[];
  isDemo?: boolean;
}

export interface StoreLocation {
  id: string;
  name: string;
  city: string;
  address: string;
  hours: string;
  phone: string;
  email: string;
  mapsUrl: string;
  services: string[];
}

export interface StorefrontStatus {
  mode: "live" | "demo";
  domain: string | null;
  apiVersion: string;
}
