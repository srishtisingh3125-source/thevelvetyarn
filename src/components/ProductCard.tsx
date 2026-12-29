"use client";
import { useRouter } from "next/navigation";
import { Heart, ShoppingBag } from "lucide-react";
import { Product } from "@/lib/supabase";
import { useStore } from "@/context/StoreContext";

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, wishlistIds, openProductModal } = useStore() as any;
  const router = useRouter();
  const saved = wishlistIds.includes(product.id);
  const discount =
    product.original_price && product.original_price > product.price
      ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
      : 0;

 return (
    <div className="silk-card rounded-3xl overflow-hidden flex flex-col group transition duration-300 hover:-translate-y-0.5">
      <div className="relative aspect-[4/5] bg-[#f7efe9] overflow-hidden">
        <div
          role="button"
          tabIndex={0}
          onClick={() => openProductModal?.(product)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openProductModal?.(product);
            }
          }}
          className="w-full h-full cursor-pointer"
          aria-label={`View ${product.title}`}
        >
          <img
            src={product.image_url}
            alt={product.title}
            className={`w-full h-full object-cover transition duration-300 hover:scale-105 ${
              product.is_sold_out ? "opacity-60 grayscale" : ""
            }`}
          />
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label="Save item"
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center shadow-xs"
        >
          <Heart
            className={`w-4 h-4 ${
              saved ? "fill-rose-500 text-rose-500" : "text-zinc-600"
            }`}
          />
        </button>

        {product.is_sold_out ? (
          <span className="absolute top-2.5 left-2.5 bg-[#2b1820]/90 text-[#fff7f9] text-[10px] font-bold px-2.5 py-1 rounded-full">
            SOLD OUT
          </span>
        ) : discount > 0 ? (
          <span className="absolute top-2.5 left-2.5 bg-[#9f2b4e] text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
            {discount}% OFF
          </span>
        ) : null}
      </div>

      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5 text-[#1e1619]">
        <div>
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#9f2b4e] font-semibold">
            {product.category}
          </p>
          <button
            type="button"
            onClick={() => openProductModal?.(product)}
            className="text-left text-[15px] font-serif font-semibold text-[#1e1619] line-clamp-1 mt-0.5 hover:text-[#9f2b4e] transition"
          >
            {product.title}
          </button>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-base font-bold text-[#1e1619]">₹{product.price}</span>
            {product.original_price && product.original_price > product.price && (
              <span className="text-xs text-[#8a797f] line-through">
                ₹{product.original_price}
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-1.5 pt-1">
          <button
            type="button"
            disabled={product.is_sold_out}
            onClick={() => addToCart(product)}
            className="flex-1 py-2 px-2 rounded-xl bg-[#f7ece8] hover:bg-[#efe0da] border border-[#e3cdc6] text-[#2b1820] text-xs font-semibold flex items-center justify-center gap-1 disabled:opacity-50 transition"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add
          </button>
          <button
            type="button"
            disabled={product.is_sold_out}
            onClick={() => {
              if (addToCart(product)) router.push("/checkout?buyNow=1");
            }}
            className="flex-1 py-2 px-2 rounded-xl velvet-btn-primary text-xs font-semibold disabled:opacity-50 transition"
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}
