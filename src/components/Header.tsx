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
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 bg-[#fffaf8]/92 backdrop-blur-xl border-b border-[#ead8d2] shadow-[0_6px_24px_-18px_rgba(56,24,36,0.35)]">
      <div className="max-w-5xl mx-auto px-3 py-2.5 flex items-center gap-2.5">
        {showBack && (
          <button
            type="button"
            onClick={() => (backHref ? router.push(backHref) : router.back())}
            className="shrink-0 w-11 h-11 rounded-full bg-[#f5ece8] hover:bg-[#ead8d2] border border-[#e3cdc6] text-[#1e1619] flex items-center justify-center active:scale-95 transition"
            aria-label="Go back"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.7} />
          </button>
        )}

        <Link
          href="/"
          aria-label="The Velvet Yarn home"
          className="shrink-0 px-2.5 h-11 rounded-full bg-white/90 hover:bg-[#faf5f2] border border-[#e6d2cb] flex flex-col justify-center leading-none shadow-2xs transition"
        >
          <span className="font-serif text-[13px] font-semibold tracking-tight text-[#141012]">
            velvet
          </span>
          <svg
            viewBox="0 0 44 10"
            className="w-9 h-2.5 -mt-0.5"
            aria-hidden="true"
          >
            <path
              d="M1 6 C5 1, 9 9, 13 5 C17 1, 21 9, 25 5 C29 1, 33 9, 37 5 C40 2, 42 5, 43 5"
              fill="none"
              stroke="url(#yarnWave)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="yarnWave" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#9f2b4e" />
                <stop offset="45%" stopColor="#d4885a" />
                <stop offset="100%" stopColor="#3b264d" />
              </linearGradient>
            </defs>
          </svg>
        </Link>

        <div className="flex-1 min-w-0 flex items-center bg-[#f5ece8] border border-[#e6d2cb] focus-within:border-[#9f2b4e] focus-within:bg-white rounded-full px-3 h-11 gap-1.5 transition">
          <input
            type="text"
            value={search}
            onChange={(e) => onSearch?.(e.target.value)}
            placeholder="Search..."
            className="w-full min-w-0 bg-transparent text-sm text-[#1e1619] placeholder:text-[#7a686e] outline-none"
          />
          <Search className="w-4 h-4 text-[#6e5860] shrink-0" strokeWidth={1.7} />
        </div>

        <Link
          href="/saved"
          className="relative w-11 h-11 rounded-full flex items-center justify-center text-[#2b1820] hover:bg-[#f5ece8] hover:text-[#9f2b4e] transition shrink-0"
          aria-label="Saved items"
        >
          <Heart className="w-5 h-5" strokeWidth={1.65} />
          {(wishlistIds?.length || 0) > 0 && (
            <span className="absolute top-1 right-1 min-w-[17px] h-[17px] rounded-full bg-[#9f2b4e] text-white text-[10px] font-bold flex items-center justify-center px-1">
              {wishlistIds.length}
            </span>
          )}
        </Link>

        <Link
          href="/cart"
          className="relative w-11 h-11 rounded-full flex items-center justify-center text-[#2b1820] hover:bg-[#f5ece8] hover:text-[#9f2b4e] transition shrink-0"
          aria-label="Cart"
        >
          <ShoppingCart className="w-5 h-5" strokeWidth={1.65} />
          {cartCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[17px] h-[17px] rounded-full bg-[#b85a3a] text-white text-[10px] font-bold flex items-center justify-center px-1">
              {cartCount}
            </span>
          )}
        </Link>

        {user ? (
          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="w-11 h-11 rounded-full bg-[#fde8ef] text-[#7c1d3b] text-xs font-bold flex items-center justify-center border border-[#e7bfd0] active:scale-95 transition"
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
                <div className="atelier-sheet-in fixed right-3 top-[68px] w-[min(20rem,calc(100vw-1.5rem))] rounded-3xl bg-white text-[#1e1619] border border-[#e6d2cb] shadow-2xl py-2.5 z-50 text-sm">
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
              </>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => openAuthModal("Sign in with Gmail to access your account")}
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#2b1820] hover:bg-[#f5ece8] transition shrink-0"
            aria-label="Sign in"
          >
            <User className="w-5 h-5" strokeWidth={1.65} />
          </button>
        )}
      </div>
    </header>
  );
}
