import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  DM_Sans,
  IBM_Plex_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { CartDrawer } from "@/components/CartDrawer";
import { CartProvider } from "@/components/CartProvider";
import { FeatureModals } from "@/components/FeatureModals";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ScrollProgress } from "@/components/ScrollProgress";
import { SearchModal } from "@/components/SearchModal";
import { SmoothScroll } from "@/components/SmoothScroll";
import { StoreProvider } from "@/components/StoreProvider";
import { getCart } from "@/lib/shopify/cart-actions";
import { getBrands, getStorefrontStatus } from "@/lib/shopify";
import { siteConfig } from "@/lib/site";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [initialCart, status, brands] = await Promise.all([
    getCart(),
    Promise.resolve(getStorefrontStatus()),
    getBrands(),
  ]);

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${dmSans.variable} ${plusJakarta.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="flex min-h-full flex-col bg-white font-sans font-normal text-[#1C1917]"
      >
        <SmoothScroll>
          <StoreProvider>
            <CartProvider initialCart={initialCart}>
              <ScrollProgress />
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer status={status} />
              <CartDrawer />
              <SearchModal brands={brands} />
              <FeatureModals />
            </CartProvider>
          </StoreProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
