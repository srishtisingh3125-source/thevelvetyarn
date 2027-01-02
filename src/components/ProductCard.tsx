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

 const pAny = product as any;
  const ratingVal = Number(pAny.rating || 4.8).toFixed(1);
  const rawCount = Number(pAny.rating_count ?? 24);
  const formattedCount =
    rawCount >= 1000 ? `${(rawCount / 1000).toFixed(1)}k` : String(rawCount);

  return (
    <div className="bg-white sm:silk-card sm:rounded-2xl overflow-hidden flex flex-col group border-b border-r border-[#f0e3de] sm:border">
      <div className="relative aspect-[3/4] bg-[#f7efe9] overflow-hidden">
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

        {product.is_sold_out && (
          <span className="absolute top-2 left-2 bg-[#2b1820]/90 text-[#fff7f9] text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full">
            Sold Out
          </span>
        )}

        <div className="absolute bottom-2 left-2 bg-white/92 backdrop-blur-xs text-[#1e1619] text-[11px] font-semibold px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1 leading-none">
          <span>{ratingVal}</span>
          <span className="text-[#0f8a65] text-[10px]">★</span>
          <span className="text-[#d4c4be]">|</span>
          <span className="text-[#5c4f54] font-medium">{formattedCount}</span>
        </div>
      </div>

      <div className="px-2.5 pt-2 pb-3 flex-1 flex flex-col justify-between text-[#1e1619]">
        <div className="flex items-start justify-between gap-1.5">
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-bold text-[#1e1619] truncate">
              {product.category || "The Velvet Yarn"}
            </p>
            <Link
              href={`/product/${product.id}`}
              className="block text-[12px] text-[#5c4f54] truncate mt-0.5 hover:text-[#9f2b4e] transition"
            >
              {product.title}
            </Link>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label="Save item"
            aria-pressed={saved}
            className="shrink-0 p-1 -mr-1 text-[#2b1820] active:scale-90 transition"
          >
            <Heart
              strokeWidth={1.7}
              className={`w-4 h-4 transition-transform duration-200 ${
                saved ? "fill-[#9f2b4e] text-[#9f2b4e] scale-110" : "text-[#4a3940]"
              }`}
            />
          </button>
        </div>

        <div className="flex items-baseline flex-wrap gap-1.5 mt-1.5">
          <span className="text-[13px] font-bold text-[#1e1619]">
            ₹{Number(product.price || 0).toLocaleString("en-IN")}
          </span>
          {product.original_price && product.original_price > product.price && (
            <>
              <span className="text-[11px] text-[#8a797f] line-through">
                ₹{Number(product.original_price).toLocaleString("en-IN")}
              </span>
              {discount > 0 && (
                <span className="text-[11px] font-semibold text-[#c95b3c]">
                  ({discount}% OFF)
                </span>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
