"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingBag } from "lucide-react";
import { Product } from "@/lib/supabase";
import { useStore } from "@/context/StoreContext";

export default function ProductCard({ product }: { product: Product }) {
  const { user, openAuthModal, addToCart, toggleWishlist, wishlistIds } = useStore() as any;
  const router = useRouter();
  const saved = wishlistIds.includes(product.id);
  const discount =
    product.original_price && product.original_price > product.price
      ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
      : 0;

 const showLuxuryMarkdown = discount >= 5 && discount <= 70;

  return (
    <div className="atelier-rise silk-card rounded-3xl overflow-hidden flex flex-col group transition duration-300 hover:-translate-y-0.5">
      <div className="relative aspect-[4/5] bg-[#f7efe9] overflow-hidden">
        <Link
          href={`/product/${product.id}`}
          className="block w-full h-full"
          aria-label={`View ${product.title}`}
        >
          <img
            src={product.image_url}
            alt={product.title}
            className={`w-full h-full object-cover transition duration-500 group-hover:scale-105 ${
              product.is_sold_out ? "opacity-60 grayscale" : ""
            }`}
          />
        </Link>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label="Save item"
          aria-pressed={saved}
          className="absolute top-2 right-2 w-11 h-11 rounded-full bg-white/92 backdrop-blur-xs border border-[#ead8d2] flex items-center justify-center shadow-xs active:scale-95 transition"
        >
          <Heart
            strokeWidth={1.65}
            className={`w-4 h-4 transition-transform duration-200 ${
              saved ? "fill-[#9f2b4e] text-[#9f2b4e] scale-110" : "text-[#4a3940]"
            }`}
          />
        </button>

        {product.is_sold_out ? (
          <span className="absolute top-2.5 left-2.5 bg-[#2b1820]/90 text-[#fff7f9] text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full">
            Sold Out
          </span>
        ) : showLuxuryMarkdown ? (
          <span className="absolute top-2.5 left-2.5 bg-[#4b1d2e]/95 text-[#fdf7f8] text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-xs">
            Save {discount}%
          </span>
        ) : null}
      </div>

      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5 text-[#1e1619]">
        <div>
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#9f2b4e] font-semibold">
            {product.category}
          </p>
          <Link
            href={`/product/${product.id}`}
            className="block text-left text-[17px] font-serif font-semibold text-[#1e1619] line-clamp-1 mt-0.5 hover:text-[#9f2b4e] transition"
          >
            {product.title}
          </Link>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-base font-bold text-[#1e1619]">₹{product.price}</span>
            {product.original_price && product.original_price > product.price && (
              <span className="text-xs text-[#8a797f] line-through">
                ₹{product.original_price}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5 pt-1">
          <button
            type="button"
            disabled={product.is_sold_out}
            onClick={() => addToCart(product)}
            className="min-h-[40px] py-2 px-2 rounded-xl bg-[#f7ece8] hover:bg-[#efe0da] border border-[#e3cdc6] text-[#2b1820] text-[11px] font-semibold whitespace-nowrap flex items-center justify-center gap-1 active:scale-[0.98] disabled:opacity-50 transition"
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
            <span>Add</span>
          </button>
          <button
            type="button"
            disabled={product.is_sold_out}
            onClick={() => {
              if (!user) {
                openAuthModal("Sign in with Gmail to buy this piece");
                return;
              }
              if (product.is_sold_out) return;
              try {
                sessionStorage.setItem("tvy_buy_now", JSON.stringify([{ product, qty: 1 }]));
              } catch {}
              router.push("/checkout?buyNow=1");
            }}
            className="min-h-[40px] py-2 px-2 rounded-xl velvet-btn-primary text-[11px] font-semibold whitespace-nowrap flex items-center justify-center active:scale-[0.98] disabled:opacity-50 transition"
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}
