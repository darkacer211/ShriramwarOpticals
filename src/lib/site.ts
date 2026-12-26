export const siteConfig = {
  name: "Shriramwar Opticals",
  shortName: "Shriramwar",
  legalName: "Shriramwar Opticals",
  tagline: "Your vision, your vibe",
  description:
    "Curated multi-brand sunglasses, prescription eyeglasses, and blue-light screen eyewear — backed by precision in-store eye testing and trusted optical care.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  currency: process.env.NEXT_PUBLIC_DEFAULT_CURRENCY || "INR",
  freeShippingThreshold: 2000,
  email: "shriramwaropticals@gmail.com",
  phone: "9765062611",
  phoneHref: "tel:+919765062611",
  instagramHandle: "@shriramwaropticals",
  instagram: "https://www.instagram.com/shriramwaropticals/",
  mapsUrl: "https://maps.app.goo.gl/QWQif49AsSMDw6i8A",
  logo: "/images/logo-shriramwar.png",
  megaMenu: [
    {
      label: "Sunglasses",
      href: "/collections/sunglasses",
      groups: [
        {
          heading: "Shop By",
          links: [
            { label: "Men's Sunglasses", href: "/collections/sunglasses?audience=Men" },
            { label: "Women's Sunglasses", href: "/collections/sunglasses?audience=Women" },
            { label: "All Sunglasses", href: "/collections/sunglasses" },
          ],
        },
        {
          heading: "Frame Shape",
          links: [
            { label: "Aviator", href: "/collections/sunglasses?shape=Aviator" },
            { label: "Rectangular", href: "/collections/sunglasses?shape=Rectangular" },
            { label: "Square", href: "/collections/sunglasses?shape=Square" },
            { label: "Cat-Eye", href: "/collections/sunglasses?shape=Cat-Eye" },
            { label: "Round", href: "/collections/sunglasses?shape=Round" },
            { label: "Shield", href: "/collections/sunglasses?shape=Shield" },
          ],
        },
      ],
    },
    {
      label: "Eyeglasses",
      href: "/collections/eyeglasses",
      groups: [
        {
          heading: "Shop By",
          links: [
            { label: "Men's Eyeglasses", href: "/collections/eyeglasses?audience=Men" },
            { label: "Women's Eyeglasses", href: "/collections/eyeglasses?audience=Women" },
            { label: "Kids' Eyeglasses", href: "/collections/eyeglasses?audience=Kids" },
          ],
        },
        {
          heading: "Frame Style",
          links: [
            { label: "Geometric", href: "/collections/eyeglasses?shape=Geometric" },
            { label: "Rectangular", href: "/collections/eyeglasses?shape=Rectangular" },
            { label: "All Optical Frames", href: "/collections/eyeglasses" },
          ],
        },
      ],
    },
    {
      label: "Screen (BLU)",
      href: "/collections/screen",
      groups: [
        {
          heading: "Digital Care",
          links: [
            { label: "Zero-Power BLU", href: "/collections/screen" },
            { label: "Kids' Screen Shield", href: "/collections/screen?audience=Kids" },
            { label: "Work & Studio Edit", href: "/collections/screen" },
          ],
        },
      ],
    },
  ],
  nav: [
    { label: "Sunglasses", href: "/collections/sunglasses" },
    { label: "Eyeglasses", href: "/collections/eyeglasses" },
    { label: "Screen (BLU)", href: "/collections/screen" },
    { label: "Stores", href: "/stores" },
    { label: "About", href: "/about" },
  ],
  footerLinks: {
    explore: [
      { label: "All Eyewear", href: "/collections" },
      { label: "Sunglasses", href: "/collections/sunglasses" },
      { label: "Eyeglasses", href: "/collections/eyeglasses" },
      { label: "Screen (BLU)", href: "/collections/screen" },
    ],
    services: [
      { label: "In-Store Eye Test", href: "/stores#eye-test" },
      { label: "Store Locator", href: "/stores" },
      { label: "Saved Wishlist", href: "/wishlist" },
      { label: "Frame Size Guide", href: "/about#sizing" },
    ],
    about: [
      { label: "About Shriramwar", href: "/about" },
      { label: "Campaign Lookbook", href: "/lookbook" },
      { label: "Shipping & Returns", href: "/about#shipping" },
      { label: "Warranty & Care", href: "/about#warranty" },
    ],
  },
} as const;
