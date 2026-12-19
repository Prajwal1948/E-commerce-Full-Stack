"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

export interface CartProductInfo {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
  brand: string;
  images: Array<{ url: string; alt: string }>;
}

export interface CartVariantInfo {
  id: string;
  name: string;
  priceDelta: number;
  stock: number;
}

export interface CartItemView {
  id: string; // DB cartItem id or guest composite key
  productId: string;
  variantId: string | null;
  quantity: number;
  savedForLater: boolean;
  product: CartProductInfo;
  variant: CartVariantInfo | null;
}

export interface AppliedCouponState {
  code: string;
  description: string;
  discountType: string;
  discountValue: number;
  discount: number;
}

interface CartContextValue {
  items: CartItemView[];
  activeItems: CartItemView[];
  savedItems: CartItemView[];
  itemCount: number;
  subtotal: number;
  isLoading: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (params: {
    product: CartProductInfo;
    variant?: CartVariantInfo | null;
    quantity?: number;
    openMiniCart?: boolean;
  }) => Promise<boolean>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  toggleSaveForLater: (itemId: string, savedForLater: boolean) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
  wishlistIds: Set<string>;
  toggleWishlist: (productId: string) => Promise<void>;
  appliedCoupon: AppliedCouponState | null;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
}

const GUEST_STORAGE_KEY = "shopora_guest_cart";

const CartContext = React.createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated" && Boolean(session?.user?.id);

  const [items, setItems] = React.useState<CartItemView[]>([]);
  const [wishlistIds, setWishlistIds] = React.useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = React.useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
  const [appliedCoupon, setAppliedCoupon] = React.useState<AppliedCouponState | null>(null);

  const loadGuestCart = React.useCallback((): CartItemView[] => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(GUEST_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, []);

  const persistGuestCart = React.useCallback((nextItems: CartItemView[]) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(nextItems));
  }, []);

  const refreshCart = React.useCallback(async () => {
    if (status === "loading") return;

    if (!isAuthenticated) {
      setItems(loadGuestCart());
      setWishlistIds(new Set());
      return;
    }

    setIsLoading(true);
    try {
      // Check if guest cart items need merging first
      const guestItems = loadGuestCart();
      if (guestItems.length > 0) {
        await fetch("/api/cart/merge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: guestItems.map((i) => ({
              productId: i.productId,
              variantId: i.variantId,
              quantity: i.quantity,
            })),
          }),
        });
        localStorage.removeItem(GUEST_STORAGE_KEY);
      }

      const [cartRes, wishRes] = await Promise.all([
        fetch("/api/cart"),
        fetch("/api/wishlist"),
      ]);
      if (cartRes.ok) {
        const json = await cartRes.json();
        setItems(json.data?.items ?? []);
      }
      if (wishRes.ok) {
        const wJson = await wishRes.json();
        const ids = new Set<string>(
          (wJson.data ?? []).map((w: { productId: string }) => w.productId)
        );
        setWishlistIds(ids);
      }
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, loadGuestCart, status]);

  React.useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const activeItems = React.useMemo(
    () => items.filter((i) => !i.savedForLater),
    [items]
  );

  const savedItems = React.useMemo(
    () => items.filter((i) => i.savedForLater),
    [items]
  );

  const itemCount = React.useMemo(
    () => activeItems.reduce((sum, i) => sum + i.quantity, 0),
    [activeItems]
  );

  const subtotal = React.useMemo(
    () =>
      activeItems.reduce((sum, item) => {
        const unit = item.product.price + (item.variant?.priceDelta ?? 0);
        return sum + unit * item.quantity;
      }, 0),
    [activeItems]
  );

  const addItem: CartContextValue["addItem"] = async ({
    product,
    variant = null,
    quantity = 1,
    openMiniCart = true,
  }) => {
    const availableStock = variant
      ? Math.min(product.stock, variant.stock)
      : product.stock;

    if (availableStock <= 0) {
      toast.error("This product is currently out of stock");
      return false;
    }

    if (!isAuthenticated) {
      const key = `${product.id}:${variant?.id ?? "base"}`;
      const current = loadGuestCart();
      const existingIdx = current.findIndex((i) => i.id === key);
      const existingQty =
        existingIdx >= 0 && !current[existingIdx].savedForLater
          ? current[existingIdx].quantity
          : 0;

      if (existingQty + quantity > availableStock) {
        toast.error(`Only ${availableStock} unit(s) available in stock`);
        return false;
      }

      const next = [...current];
      if (existingIdx >= 0) {
        next[existingIdx] = {
          ...next[existingIdx],
          quantity: existingQty + quantity,
          savedForLater: false,
        };
      } else {
        next.unshift({
          id: key,
          productId: product.id,
          variantId: variant?.id ?? null,
          quantity,
          savedForLater: false,
          product,
          variant,
        });
      }
      setItems(next);
      persistGuestCart(next);
      toast.success(`Added ${product.name} to cart`);
      if (openMiniCart) setIsDrawerOpen(true);
      return true;
    }

    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          variantId: variant?.id ?? null,
          quantity,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Unable to add item to cart");
        return false;
      }
      setItems(json.data?.items ?? []);
      toast.success(`Added ${product.name} to cart`);
      if (openMiniCart) setIsDrawerOpen(true);
      return true;
    } catch {
      toast.error("Network error while adding to cart");
      return false;
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    if (quantity < 1) return;

    if (!isAuthenticated) {
      const current = loadGuestCart();
      const target = current.find((i) => i.id === itemId);
      if (!target) return;
      const availableStock = target.variant
        ? Math.min(target.product.stock, target.variant.stock)
        : target.product.stock;

      if (quantity > availableStock) {
        toast.error(`Only ${availableStock} unit(s) available in stock`);
        return;
      }
      const next = current.map((i) => (i.id === itemId ? { ...i, quantity } : i));
      setItems(next);
      persistGuestCart(next);
      return;
    }

    const res = await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, quantity }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json?.error?.message ?? "Could not update quantity");
      return;
    }
    setItems(json.data?.items ?? []);
  };

  const toggleSaveForLater = async (itemId: string, savedForLater: boolean) => {
    if (!isAuthenticated) {
      const next = loadGuestCart().map((i) =>
        i.id === itemId ? { ...i, savedForLater } : i
      );
      setItems(next);
      persistGuestCart(next);
      toast.success(savedForLater ? "Saved for later" : "Moved back to cart");
      return;
    }

    const res = await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, savedForLater }),
    });
    const json = await res.json();
    if (res.ok) {
      setItems(json.data?.items ?? []);
      toast.success(savedForLater ? "Saved for later" : "Moved back to cart");
    }
  };

  const removeItem = async (itemId: string) => {
    if (!isAuthenticated) {
      const next = loadGuestCart().filter((i) => i.id !== itemId);
      setItems(next);
      persistGuestCart(next);
      toast.success("Item removed from cart");
      return;
    }

    const res = await fetch(`/api/cart?itemId=${encodeURIComponent(itemId)}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (res.ok) {
      setItems(json.data?.items ?? []);
      toast.success("Item removed from cart");
    }
  };

  const clearCart = async () => {
    if (!isAuthenticated) {
      const next = loadGuestCart().filter((i) => i.savedForLater);
      setItems(next);
      persistGuestCart(next);
      setAppliedCoupon(null);
      return;
    }

    const res = await fetch("/api/cart", { method: "DELETE" });
    if (res.ok) {
      const json = await res.json();
      setItems(json.data?.items ?? []);
      setAppliedCoupon(null);
    }
  };

  const toggleWishlist = async (productId: string) => {
    if (!isAuthenticated) {
      toast.info("Please sign in to save items to your wishlist");
      return;
    }

    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    const json = await res.json();
    if (res.ok) {
      const saved = Boolean(json.data?.saved);
      setWishlistIds((prev) => {
        const next = new Set(prev);
        if (saved) next.add(productId);
        else next.delete(productId);
        return next;
      });
      toast.success(saved ? "Added to wishlist" : "Removed from wishlist");
    }
  };

  const applyCoupon = async (code: string) => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return false;
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed, subtotal }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json?.error?.message ?? "Invalid coupon code");
        return false;
      }
      setAppliedCoupon(json.data);
      toast.success(`Coupon ${json.data.code} applied!`);
      return true;
    } catch {
      toast.error("Failed to validate coupon");
      return false;
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    toast.info("Coupon removed");
  };

  // Re-validate applied coupon when subtotal changes
  React.useEffect(() => {
    if (!appliedCoupon || subtotal <= 0) {
      if (subtotal <= 0 && appliedCoupon) setAppliedCoupon(null);
      return;
    }
    fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: appliedCoupon.code, subtotal }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.data) setAppliedCoupon(json.data);
        else setAppliedCoupon(null);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  return (
    <CartContext.Provider
      value={{
        items,
        activeItems,
        savedItems,
        itemCount,
        subtotal,
        isLoading,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addItem,
        updateQuantity,
        toggleSaveForLater,
        removeItem,
        clearCart,
        refreshCart,
        wishlistIds,
        toggleWishlist,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = React.useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}

