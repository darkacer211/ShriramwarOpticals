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
import {
  addToCart as serverAddToCart,
  applyDiscountCode as serverApplyDiscountCode,
  getCart as serverGetCart,
  removeCartLine as serverRemoveCartLine,
  updateCartLine as serverUpdateCartLine,
  updateCartNote as serverUpdateCartNote,
} from "@/lib/shopify/cart-actions";
import type { Cart, CartAttribute } from "@/lib/shopify/types";

interface CartContextValue {
  cart: Cart | null;
  isOpen: boolean;
  isSearchOpen: boolean;
  isPending: boolean;
  error: string | null;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  addItem: (
    variantId: string,
    quantity?: number,
    options?: { attributes?: CartAttribute[]; lensAddonPrice?: number }
  ) => Promise<void>;
  updateItem: (lineId: string, quantity: number) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
  applyPromo: (code: string) => Promise<void>;
  setNote: (note: string) => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({
  children,
  initialCart,
}: {
  children: ReactNode;
  initialCart: Cart;
}) {
  const [cart, setCart] = useState<Cart | null>(initialCart);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    serverGetCart()
      .then((next) => setCart(next))
      .catch(() => {});
  }, []);

  const openCart = useCallback(() => {
    setError(null);
    setIsOpen(true);
  }, []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const openSearch = useCallback(() => setIsSearchOpen(true), []);
  const closeSearch = useCallback(() => setIsSearchOpen(false), []);

  const addItem = useCallback(
    async (
      variantId: string,
      quantity = 1,
      options?: { attributes?: CartAttribute[]; lensAddonPrice?: number }
    ) => {
      setIsPending(true);
      setError(null);
      try {
        const updated = await serverAddToCart(variantId, quantity, options);
        setCart(updated);
        setIsOpen(true);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not add item to bag."
        );
        setIsOpen(true);
      } finally {
        setIsPending(false);
      }
    },
    []
  );

  const updateItem = useCallback(async (lineId: string, quantity: number) => {
    setIsPending(true);
    setError(null);
    try {
      const updated = await serverUpdateCartLine(lineId, quantity);
      setCart(updated);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update quantity."
      );
    } finally {
      setIsPending(false);
    }
  }, []);

  const removeItem = useCallback(async (lineId: string) => {
    setIsPending(true);
    setError(null);
    try {
      const updated = await serverRemoveCartLine(lineId);
      setCart(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove item.");
    } finally {
      setIsPending(false);
    }
  }, []);

  const applyPromo = useCallback(async (code: string) => {
    setIsPending(true);
    setError(null);
    try {
      const updated = await serverApplyDiscountCode(code);
      setCart(updated);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not apply promo code."
      );
    } finally {
      setIsPending(false);
    }
  }, []);

  const setNote = useCallback(async (note: string) => {
    setIsPending(true);
    try {
      const updated = await serverUpdateCartNote(note);
      setCart(updated);
    } finally {
      setIsPending(false);
    }
  }, []);

  useEffect(() => {
    const locked = isOpen || isSearchOpen;
    if (!locked) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen, isSearchOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        setIsSearchOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      isOpen,
      isSearchOpen,
      isPending,
      error,
      openCart,
      closeCart,
      openSearch,
      closeSearch,
      addItem,
      updateItem,
      removeItem,
      applyPromo,
      setNote,
    }),
    [
      cart,
      isOpen,
      isSearchOpen,
      isPending,
      error,
      openCart,
      closeCart,
      openSearch,
      closeSearch,
      addItem,
      updateItem,
      removeItem,
      applyPromo,
      setNote,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
