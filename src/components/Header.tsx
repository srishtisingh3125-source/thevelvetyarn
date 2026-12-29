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
    <header className="sticky top-0 z-40 bg-[#fffaf8]/92 backdrop-blur-xl border-b border-[#ead8d2] shadow-[0_6px_24px_-18px_rgba(56,24,36,0.35)]">
      <div className="max-w-5xl mx-auto px-3 py-2.5 flex items-center gap-2.5">
        {showBack && (
          <button
            type="button"
            onClick={() => (backHref ? router.push(backHref) : router.back())}
            className="shrink-0 w-9 h-9 rounded-full bg-[#f5ece8] hover:bg-[#ead8d2] border border-[#e3cdc6] text-[#1e1619] flex items-center justify-center active:scale-95 transition"
            aria-label="Go back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}

        <Link
          href="/"
          className="shrink-0 w-9 h-9 rounded-full velvet-btn-primary flex items-center justify-center font-serif text-xs font-bold tracking-wide shadow-sm"
        >
          VY
        </Link>

        <div className="flex-1 min-w-0 flex items-center bg-[#f5ece8] border border-[#e6d2cb] focus-within:border-[#9f2b4e] focus-within:bg-white rounded-full px-3.5 py-2 gap-2 transition">
          <input
            type="text"
            value={search}
            onChange={(e) => onSearch?.(e.target.value)}
            placeholder="Search bouquets, tops, charms..."
            className="w-full min-w-0 bg-transparent text-sm text-[#1e1619] placeholder:text-[#7a686e] outline-none"
          />
          <Search className="w-4 h-4 text-[#6e5860] shrink-0" />
        </div>

        <Link href="/saved" className="relative p-1.5 text-[#2b1820] hover:text-[#9f2b4e] transition" aria-label="Saved items">
          <Heart className="w-5 h-5" />
          {(wishlistIds?.length || 0) > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] rounded-full bg-[#9f2b4e] text-white text-[10px] font-bold flex items-center justify-center px-1">
              {wishlistIds.length}
            </span>
          )}
        </Link>

        <Link href="/cart" className="relative p-1.5 text-[#2b1820] hover:text-[#9f2b4e] transition" aria-label="Cart">
          <ShoppingCart className="w-5 h-5" />
          {cartCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] rounded-full bg-[#b85a3a] text-white text-[10px] font-bold flex items-center justify-center px-1">
              {cartCount}
            </span>
          )}
        </Link>

        {user ? (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="w-8 h-8 rounded-full bg-[#fde8ef] text-[#7c1d3b] text-xs font-bold flex items-center justify-center border border-[#e7bfd0] active:scale-95 transition"
              aria-label="Account menu"
            >
              {user.email?.[0]?.toUpperCase() || "U"}
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white text-[#1e1619] border border-[#e6d2cb] shadow-2xl py-2 z-50 text-sm">
                <div className="px-4 py-2 border-b border-[#f0e3de]">
                  <p className="text-[11px] uppercase tracking-wider text-[#7a686e]">Signed in</p>
                  <p className="font-semibold text-[#1e1619] truncate">{user.email}</p>
                </div>

                <Link
                  href="/orders"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-[#1e1619] hover:bg-[#fdf3f6]"
                >
                  <Package className="w-4 h-4 text-[#9f2b4e]" />
                  <span>My Orders</span>
                </Link>

                <Link
                  href="/saved"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-[#1e1619] hover:bg-[#fdf3f6]"
                >
                  <Heart className="w-4 h-4 text-[#9f2b4e]" />
                  <span>Saved Items</span>
                </Link>

                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-[#1e1619] hover:bg-[#fdf3f6]"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#9f2b4e]" />
                    <span>Admin Panel</span>
                  </Link>
                )}

                <div className="border-t border-[#f0e3de] my-1" />

                <Link
                  href="/terms"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-[#3d2f35] hover:bg-[#faf5f2]"
                >
                  <FileText className="w-4 h-4 text-[#6e5860]" />
                  <span>Terms &amp; Policies</span>
                </Link>

                <Link
                  href="/terms#refund-policy"
                  onClick={() => setMenuOpen(false)}
                  className="block px-4 py-2 pl-10 text-xs text-[#5c4f54] hover:bg-[#faf5f2]"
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
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[#9f2b4e] font-semibold hover:bg-[#fdf3f6]"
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
            className="p-1.5 text-[#2b1820]"
            aria-label="Sign in"
          >
            <User className="w-5 h-5" />
          </button>
        )}
      </div>
    </header>
  );
}
