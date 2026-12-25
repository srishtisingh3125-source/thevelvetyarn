"use client";
import Link from "next/link";
import { Search, ShoppingCart, User } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function Header({
  search = "",
  onSearch,
}: {
  search?: string;
  onSearch?: (v: string) => void;
}) {
  const { user, cartCount, openAuthModal, isAdmin } = useStore();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-rose-100/70">
      <div className="max-w-5xl mx-auto px-3 py-2.5 flex items-center gap-2.5">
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

        <Link href="/cart" className="relative p-1.5 text-zinc-800" aria-label="Cart">
          <ShoppingCart className="w-5 h-5" />
          {cartCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] rounded-full bg-orange-500 text-white text-[10px] font-bold flex items-center justify-center px-1">
              {cartCount}
            </span>
          )}
        </Link>

        {user ? (
          <Link href={isAdmin ? "/admin" : "/orders"} className="w-8 h-8 rounded-full bg-rose-100 text-rose-700 text-xs font-bold flex items-center justify-center border border-rose-200">
            {user.email?.[0]?.toUpperCase() || "U"}
          </Link>
        ) : (
          <button onClick={() => openAuthModal("Sign in with Gmail to access your account")} className="p-1.5 text-zinc-800" aria-label="Sign in">
            <User className="w-5 h-5" />
          </button>
        )}
      </div>
    </header>
  );
}
