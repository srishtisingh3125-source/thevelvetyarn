"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Heart, LogOut, Package, ShieldCheck, FileText, Search, ShoppingCart, User, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { supabase } from "@/lib/supabase";

type SearchSuggestion = {
  id: string;
  title: string;
  category?: string | null;
  price: number;
  image_url?: string | null;
};

let cachedCatalog: SearchSuggestion[] | null = null;

export default function Header({
  search = "",
  onSearch,
  showBack = false,
  backHref = "/",
  transparent = false,
}: {
  search?: string;
  onSearch?: (v: string) => void;
  showBack?: boolean;
  backHref?: string;
  transparent?: boolean;
}) {
  const router = useRouter();
  const { user, cartCount, wishlistIds, openAuthModal, signOut, isAdmin } = useStore() as any;
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [localSearch, setLocalSearch] = useState(search);
  const [catalog, setCatalog] = useState<SearchSuggestion[]>(cachedCatalog ?? []);
  const [cartBump, setCartBump] = useState(false);
  const prevCartCount = useRef(cartCount);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!transparent) return;
    const onScroll = () => setScrolled(window.scrollY > 120);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [transparent]);

  const isOverlay = transparent && !scrolled;
  const iconPillClass = isOverlay
    ? "bg-white/75 backdrop-blur-md border border-white/65 shadow-sm hover:bg-white/90"
    : "hover:bg-[#f5ece8]";

  const query = onSearch ? search : localSearch;
  const setQuery = (v: string) => {
    setLocalSearch(v);
    onSearch?.(v);
  };

  useEffect(() => {
    if (!searchOpen) return;
    searchInputRef.current?.focus({ preventScroll: true });

    if (!cachedCatalog) {
      supabase
        .from("products")
        .select("id, title, category, price, image_url")
        .order("created_at", { ascending: false })
        .then(({ data }) => {
          if (data) {
            cachedCatalog = data as SearchSuggestion[];
            setCatalog(cachedCatalog);
          }
        });
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  const trimmedQuery = query.trim().toLowerCase();
  const suggestions = trimmedQuery
    ? catalog
        .filter(
          (item) =>
            item.title.toLowerCase().includes(trimmedQuery) ||
            (item.category ?? "").toLowerCase().includes(trimmedQuery)
        )
        .slice(0, 6)
    : [];

  useEffect(() => {
    if (cartCount > prevCartCount.current) {
      setCartBump(true);
      const t = setTimeout(() => setCartBump(false), 380);
      prevCartCount.current = cartCount;
      return () => clearTimeout(t);
    }
    prevCartCount.current = cartCount;
  }, [cartCount]);

 useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        isOverlay
          ? "bg-transparent border-b border-transparent shadow-none"
          : "bg-[#fffaf8]/92 backdrop-blur-xl border-b border-[#ead8d2] shadow-[0_6px_24px_-18px_rgba(56,24,36,0.35)]"
      }`}
    >
      <div className="max-w-5xl mx-auto px-3 py-2.5 flex items-center gap-1 sm:gap-2.5">
        {showBack && (
          <button
            type="button"
            onClick={() => (backHref ? router.push(backHref) : router.back())}
            className={`shrink-0 w-11 h-11 rounded-full flex items-center justify-center active:scale-95 transition ${
              isOverlay
                ? "bg-white/75 backdrop-blur-md border border-white/65 shadow-sm hover:bg-white/90"
                : "bg-[#f5ece8] hover:bg-[#ead8d2] border border-[#e3cdc6]"
            }`}
            aria-label="Go back"
          >
            <ArrowLeft className="w-4 h-4 text-[#3b5b7a]" strokeWidth={1.9} />
          </button>
        )}

        <Link
          href="/"
          aria-label="The Velvet Yarn home"
          className={`shrink-0 flex items-center gap-2 sm:gap-2.5 active:scale-95 transition ${
            isOverlay
              ? "sm:pr-4 sm:rounded-full sm:bg-white/75 sm:backdrop-blur-md sm:border sm:border-white/65 sm:shadow-sm"
              : ""
          }`}
        >
          <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden bg-[#f8f5ec] border border-[#e6d2cb] flex items-center justify-center shadow-sm shrink-0">
            <img
              src="/logo.jpg"
              alt="The Velvet Yarn"
              className="w-full h-full object-cover"
            />
          </span>
          <span
            className={`font-serif font-normal uppercase text-[10.5px] sm:text-[13px] tracking-[0.11em] sm:tracking-[0.22em] text-[#1e1619] whitespace-nowrap leading-none ${
              showBack ? "hidden sm:inline" : "inline"
            }`}
          >
            The Velvet Yarn
          </span>
        </Link>

        <div className="flex-1" />

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label="Search products"
          aria-expanded={searchOpen}
          className={`relative w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-[#2b1820] hover:text-[#9f2b4e] active:scale-95 transition shrink-0 ${iconPillClass}`}
        >
          <Search className="w-5 h-5 text-[#6b4c7a]" strokeWidth={1.9} />
        </button>

        {searchOpen && (
          <>
            <button
              type="button"
              aria-label="Close search"
              onClick={() => setSearchOpen(false)}
              className="fixed inset-0 z-40 bg-[#1e1619]/30 backdrop-blur-[2px]"
            />
            <div className="fixed inset-x-0 top-0 z-50 bg-[#fffaf8]/98 backdrop-blur-xl border-b border-[#ead8d2] shadow-[0_14px_34px_-16px_rgba(43,20,29,0.35)]">
              <div className="max-w-5xl mx-auto px-3 py-2.5 flex items-center gap-2">
                <div className="flex-1 flex items-center bg-white border border-[#9f2b4e]/60 ring-4 ring-[#9f2b4e]/10 rounded-full px-3.5 h-11 gap-2 transition">
                  <Search className="w-4 h-4 text-[#9f2b4e] shrink-0" strokeWidth={1.8} />
                  <input
                    ref={searchInputRef}
                    type="search"
                    inputMode="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search crochet pieces, bouquets, charms..."
                    className="w-full min-w-0 bg-transparent text-[16px] leading-normal text-[#1e1619] placeholder:text-[#8d767e] outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear search"
                      className="w-6 h-6 rounded-full bg-[#f5ece8] text-[#5c4950] flex items-center justify-center hover:bg-[#ead8d2] transition shrink-0"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={2} />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search bar"
                  className="shrink-0 w-11 h-11 rounded-full bg-[#f5ece8] hover:bg-[#ead8d2] border border-[#e3cdc6] text-[#1e1619] flex items-center justify-center active:scale-95 transition"
                >
                  <X className="w-4 h-4" strokeWidth={1.8} />
                </button>
              </div>

              {trimmedQuery && (
                <div className="max-w-5xl mx-auto px-3 pb-3">
                  <div className="rounded-3xl bg-white border border-[#e6d2cb] shadow-lg overflow-hidden divide-y divide-[#f3e7e3]">
                    {suggestions.length > 0 ? (
                      suggestions.map((item) => (
                        <Link
                          key={item.id}
                          href={`/product/${item.id}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-[#fdf5f7] transition"
                        >
                          {item.image_url ? (
                            <img
                              src={item.image_url}
                              alt={item.title}
                              className="w-10 h-10 rounded-xl object-cover bg-[#f7efe9] shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-[#f7efe9] shrink-0" />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-serif font-semibold text-[#1e1619] truncate">
                              {item.title}
                            </p>
                            {item.category && (
                              <p className="text-[10px] uppercase tracking-[0.12em] text-[#8d767e] truncate">
                                {item.category}
                              </p>
                            )}
                          </div>
                          <span className="text-xs font-bold text-[#4b1d2e] shrink-0">
                            ₹{Number(item.price || 0).toLocaleString("en-IN")}
                          </span>
                        </Link>
                      ))
                    ) : (
                      <p className="px-4 py-3.5 text-xs text-[#7a686e] text-center">
                        No matching pieces for &ldquo;{query.trim()}&rdquo;
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}

       <Link
          href="/saved"
          className={`relative w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-[#2b1820] hover:text-[#9f2b4e] transition shrink-0 ${iconPillClass}`}
          aria-label="Saved items"
        >
          <Heart className="w-5 h-5 text-[#9f2b4e]" strokeWidth={1.9} />
          {(wishlistIds?.length || 0) > 0 && (
            <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 min-w-[17px] h-[17px] rounded-full bg-[#9f2b4e] text-white text-[10px] font-bold flex items-center justify-center px-1">
              {wishlistIds.length}
            </span>
          )}
        </Link>

        <Link
          href="/cart"
          className={`relative w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-[#2b1820] hover:text-[#9f2b4e] transition-transform duration-300 ease-out shrink-0 ${
            cartBump ? "scale-125 bg-[#fdf3f6] text-[#9f2b4e]" : `scale-100 ${iconPillClass}`
          }`}
          aria-label="Cart"
        >
          <ShoppingCart className="w-5 h-5 text-[#b85a3a]" strokeWidth={1.9} />
          {cartCount > 0 && (
            <span
              className={`absolute top-0.5 right-0.5 sm:top-1 sm:right-1 min-w-[17px] h-[17px] rounded-full bg-[#b85a3a] text-white text-[10px] font-bold flex items-center justify-center px-1 transition-transform duration-300 ${
                cartBump ? "scale-125" : "scale-100"
              }`}
            >
              {cartCount}
            </span>
          )}
        </Link>

        {user ? (
          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#fde8ef] text-[#7c1d3b] text-xs font-bold flex items-center justify-center border border-[#e7bfd0] active:scale-95 transition"
              aria-label="Account menu"
              aria-expanded={menuOpen}
            >
              {user.email?.[0]?.toUpperCase() || "U"}
            </button>

            {menuOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close account menu"
                  onClick={() => setMenuOpen(false)}
                  className="fixed inset-0 z-40 bg-[#1e1619]/35 backdrop-blur-[2px]"
                />
                <div className="atelier-sheet-in fixed right-3 top-[66px] w-56 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-white text-[#1e1619] border border-[#e6d2cb] shadow-2xl py-1.5 z-50 text-[13px]">
                  <div className="px-3.5 py-2 border-b border-[#f0e3de]">
                    <p className="text-[10px] uppercase tracking-wider text-[#7a686e]">Signed in</p>
                    <p className="font-semibold text-[#1e1619] truncate">{user.email}</p>
                  </div>

                  <Link
                    href="/orders"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-[#1e1619] hover:bg-[#fdf3f6]"
                  >
                    <Package className="w-4 h-4 text-[#6b4c7a] shrink-0" strokeWidth={1.9} />
                    <span>My Orders</span>
                  </Link>

                  <Link
                    href="/saved"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-[#1e1619] hover:bg-[#fdf3f6]"
                  >
                    <Heart className="w-4 h-4 text-[#9f2b4e] shrink-0" strokeWidth={1.9} />
                    <span>Saved Items</span>
                  </Link>

                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-[#1e1619] hover:bg-[#fdf3f6]"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#c88a2e] shrink-0" strokeWidth={1.9} />
                      <span>Admin Panel</span>
                    </Link>
                  )}

                  <div className="border-t border-[#f0e3de] my-1" />

                  <Link
                    href="/terms"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-1.5 text-[#3d2f35] hover:bg-[#faf5f2]"
                  >
                    <FileText className="w-4 h-4 text-[#4a6b5d] shrink-0" strokeWidth={1.9} />
                    <span>Terms &amp; Policies</span>
                  </Link>

                  <Link
                    href="/terms#refund-policy"
                    onClick={() => setMenuOpen(false)}
                    className="block px-3.5 py-1.5 pl-10 text-xs text-[#5c4f54] hover:bg-[#faf5f2]"
                  >
                    7-Day Refund Policy
                  </Link>

                  <div className="border-t border-[#f0e3de] mt-1 pt-1">
                    <button
                      type="button"
                      onClick={async () => {
                        setMenuOpen(false);
                        await signOut();
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[#9f2b4e] font-semibold hover:bg-[#fdf3f6]"
                    >
                      <LogOut className="w-4 h-4 text-[#b84a39] shrink-0" strokeWidth={1.9} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => openAuthModal("Sign in with Gmail to access your account")}
            className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-[#2b1820] transition shrink-0 ${iconPillClass}`}
            aria-label="Sign in"
          >
            <User className="w-5 h-5 text-[#4a6b5d]" strokeWidth={1.9} />
          </button>
        )}
      </div>
    </header>
  );
}
