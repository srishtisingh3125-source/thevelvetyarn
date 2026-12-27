"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { User } from "@supabase/supabase-js";
import { ADMIN_EMAIL, Product, supabase } from "@/lib/supabase";
import ProductDetailModal from "@/components/ProductDetailModal";

export type CartItem = { product: Product; qty: number };

type StoreContextType = {
  user: User | null;
  isAdmin: boolean;
  authModalOpen: boolean;
  authReason: string;
  openAuthModal: (reason?: string) => void;
  closeAuthModal: () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  cart: CartItem[];
  wishlistIds: string[];
  activeProduct: Product | null;
  openProductModal: (product: Product) => void;
  closeProductModal: () => void;
  addToCart: (product: Product, goToCheckout?: boolean) => boolean;
  updateQty: (productId: string, delta: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => Promise<void>;
  moveToSaved: (productId: string) => Promise<void>;
  cartCount: number;
  cartTotal: number;
};

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authReason, setAuthReason] = useState("Sign in with Google to continue");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    const saved = localStorage.getItem("tvy_cart");
    if (saved) {
      try { setCart(JSON.parse(saved)); } catch {}
    }
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    localStorage.setItem("tvy_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (!user) { setWishlistIds([]); return; }
    supabase.from("wishlist").select("product_id").eq("user_id", user.id).then(({ data }) => {
      if (data) setWishlistIds(data.map((d) => d.product_id));
    });
  }, [user]);

  const isAdmin = user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const openAuthModal = (reason = "Sign in with Google to continue") => {
    setAuthReason(reason);
    setAuthModalOpen(true);
  };

  const signInWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: typeof window !== "undefined" ? window.location.origin : undefined },
    });
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const addToCart = (product: Product) => {
    if (!user) {
      openAuthModal("Sign in with Gmail to add items to your cart");
      return false;
    }
    if (product.is_sold_out) return false;
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) return prev.map((i) => (i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { product, qty: 1 }];
    });
    return true;
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === productId ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

 const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = async (productId: string) => {
    if (!user) {
      openAuthModal("Sign in with Gmail to save your favorite crochet pieces");
      return;
    }
    const exists = wishlistIds.includes(productId);
    if (exists) {
      setWishlistIds((p) => p.filter((id) => id !== productId));
      await supabase.from("wishlist").delete().eq("user_id", user.id).eq("product_id", productId);
    } else {
      setWishlistIds((p) => [...p, productId]);
      await supabase.from("wishlist").insert({ user_id: user.id, product_id: productId });
    }
  };

  const moveToSaved = async (productId: string) => {
    if (!user) {
      openAuthModal("Sign in with Gmail to save your favorite crochet pieces");
      return;
    }
    if (!wishlistIds.includes(productId)) {
      setWishlistIds((p) => [...p, productId]);
      await supabase.from("wishlist").insert({ user_id: user.id, product_id: productId });
    }
    removeFromCart(productId);
  };

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const cartTotal = cart.reduce((sum, i) => sum + i.product.price * i.qty, 0);

  return (
    <StoreContext.Provider
      value={{
        user, isAdmin, authModalOpen, authReason, openAuthModal,
        closeAuthModal: () => setAuthModalOpen(false),
        signInWithGoogle, signOut, cart, wishlistIds, addToCart,
        updateQty, removeFromCart, clearCart, toggleWishlist, moveToSaved,
        activeProduct,
        openProductModal: (product: Product) => setActiveProduct(product),
        closeProductModal: () => setActiveProduct(null),
        cartCount, cartTotal,
      }}
    >
      {children}
      <ProductDetailModal />
    </StoreContext.Provider>
  );
}

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
};
