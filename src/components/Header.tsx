"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Heart, LogOut, Package, ShieldCheck, FileText, Search, ShoppingCart, User } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function Header({
  search = "",
  onSearch,
  showBack = false,
  backHref = "/",
}: {
  search?: string;
  onSearch?: (v: string) => void;
  showBack?: boolean;
  backHref?: string;
}) {
  const router = useRouter();
  const { user, cartCount, wishlistIds, openAuthModal, signOut, isAdmin } = useStore() as any;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-rose-100/70">
      <div className="max-w-5xl mx-auto px-3 py-2.5 flex items-center gap-2.5">
        {showBack && (
          <button
            type="button"
            onClick={() => (backHref ? router.push(backHref) : router.back())}
            className="shrink-0 w-9 h-9 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-800 flex items-center justify-center active:scale-95 transition"
            aria-label="Go back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}

        <Link href="/" className="shrink-0 w-9 h-9 rounded-full bg-zinc-900 text-rose-100 flex items-center justify-center font-serif text-xs font-bold tracking-tight">
          VY
        </Link>

        <div className="flex-1 flex items-center bg-zinc-100 rounded-full px-3.5 py-2 gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => onSearch?.(e.target.value)}
            placeholder="Search for crochet bouquets, tops..."
            className="w-full bg-transparent text-sm text-zinc-800 placeholder:text-zinc-400 outline-none"
          />
          <Search className="w-4 h-4 text-zinc-600 shrink-0" />
        </div>

        <Link href="/saved" className="relative p-1.5 text-zinc-800 hover:text-rose-600 transition" aria-label="Saved items">
          <Heart className="w-5 h-5" />
          {(wishlistIds?.length || 0) > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center px-1">
              {wishlistIds.length}
            </span>
          )}
        </Link>

        <Link href="/cart" className="relative p-1.5 text-zinc-800 hover:text-zinc-950 transition" aria-label="Cart">
          <ShoppingCart className="w-5 h-5" />
          {cartCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] rounded-full bg-orange-500 text-white text-[10px] font-bold flex items-center justify-center px-1">
              {cartCount}
            </span>
          )}
        </Link>

        {user ? (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="w-8 h-8 rounded-full bg-rose-100 text-rose-700 text-xs font-bold flex items-center justify-center border border-rose-200 active:scale-95 transition"
              aria-label="Account menu"
            >
              {user.email?.[0]?.toUpperCase() || "U"}
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-rose-100 shadow-xl py-2 z-50 text-sm">
                <div className="px-4 py-2 border-b border-zinc-100">
                  <p className="text-[11px] uppercase tracking-wider text-zinc-400">Signed in</p>
                  <p className="font-medium text-zinc-900 truncate">{user.email}</p>
                </div>

                <Link
                  href="/orders"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-zinc-800 hover:bg-rose-50/70"
                >
                  <Package className="w-4 h-4 text-rose-600" />
                  <span>My Orders</span>
                </Link>

                <Link
                  href="/saved"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-zinc-800 hover:bg-rose-50/70"
                >
                  <Heart className="w-4 h-4 text-rose-600" />
                  <span>Saved Items</span>
                </Link>

                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-zinc-800 hover:bg-rose-50/70"
                  >
                    <ShieldCheck className="w-4 h-4 text-rose-600" />
                    <span>Admin Panel</span>
                  </Link>
                )}

                <div className="border-t border-zinc-100 my-1" />

                <Link
                  href="/terms"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-zinc-700 hover:bg-zinc-50"
                >
                  <FileText className="w-4 h-4 text-zinc-500" />
                  <span>Terms &amp; Policies</span>
                </Link>

                <Link
                  href="/terms#refund-policy"
                  onClick={() => setMenuOpen(false)}
                  className="block px-4 py-2 pl-10 text-xs text-zinc-600 hover:bg-zinc-50"
                >
                  7-Day Refund Policy
                </Link>

                <div className="border-t border-zinc-100 mt-1 pt-1">
                  <button
                    type="button"
                    onClick={async () => {
                      setMenuOpen(false);
                      await signOut();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-rose-600 font-medium hover:bg-rose-50"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => openAuthModal("Sign in with Gmail to access your account")}
            className="p-1.5 text-zinc-800"
            aria-label="Sign in"
          >
            <User className="w-5 h-5" />
          </button>
        )}
      </div>
    </header>
  );
}
