"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface StoreContextValue {
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  isEyeTestOpen: boolean;
  openEyeTest: () => void;
  closeEyeTest: () => void;
  isAccountOpen: boolean;
  openAccount: () => void;
  closeAccount: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);
const WISHLIST_KEY = "shriramwar_wishlist";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [isEyeTestOpen, setIsEyeTestOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const rawW = localStorage.getItem(WISHLIST_KEY);
        if (rawW) {
          const parsed = JSON.parse(rawW);
          if (Array.isArray(parsed)) setWishlistIds(parsed);
        }
      } catch {
        // ignore storage errors
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlistIds((prev) => {
      const next = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      try {
        localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      wishlistIds,
      toggleWishlist,
      isWishlisted,
      isEyeTestOpen,
      openEyeTest: () => setIsEyeTestOpen(true),
      closeEyeTest: () => setIsEyeTestOpen(false),
      isAccountOpen,
      openAccount: () => setIsAccountOpen(true),
      closeAccount: () => setIsAccountOpen(false),
    }),
    [wishlistIds, toggleWishlist, isWishlisted, isEyeTestOpen, isAccountOpen]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
