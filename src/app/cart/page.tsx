"use client";
import Link from "next/link";
import Header from "@/components/Header";
import { useStore } from "@/context/StoreContext";

export default function CartPage() {
  const { cart, updateQty, removeFromCart, moveToSaved, cartTotal } = useStore();
return (
    <main className="min-h-screen velvet-atelier-bg text-[#1e1619] atelier-scroll-pad">
      <Header showBack backHref="/" />
      <div className="max-w-xl mx-auto px-3.5 sm:px-4 py-6 space-y-3.5">
        <div className="flex items-baseline justify-between">
          <div>
            <h1 className="text-2xl font-serif font-bold text-[#1e1619]">Your Bag</h1>
            <p className="text-[11px] text-[#5c4f54]">Shiprocket 7–9 day dispatch · 7-day refund window</p>
          </div>
          <Link href="/saved" className="text-xs font-semibold text-[#9f2b4e] underline underline-offset-2">
            View Saved
          </Link>
        </div>
        {cart.length === 0 ? (
          <div className="silk-card rounded-3xl p-8 text-center text-sm text-[#5c4f54]">
            Your cart is empty.{" "}
            <Link href="/" className="underline font-semibold text-[#9f2b4e]">
              Explore crochet drops
            </Link>
          </div>
        ) : (
          <>
            {cart.map(({ product, qty }) => (
              <div
                key={product.id}
                className="atelier-rise silk-card rounded-3xl p-3.5 flex items-center gap-3.5 text-[#1e1619]"
              >
                <Link href={`/product/${product.id}`} className="shrink-0">
                  <img
                    src={product.image_url}
                    alt={product.title}
                    className="w-18 h-18 rounded-2xl object-cover border border-[#ead8d2]"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/product/${product.id}`}
                    className="block text-base font-serif font-semibold text-[#1e1619] truncate hover:text-[#9f2b4e] transition"
                  >
                    {product.title}
                  </Link>
                  <p className="text-xs font-bold text-[#9f2b4e] mt-0.5">
                    ₹{(Number(product.price || 0) * qty).toLocaleString("en-IN")}
                    <span className="text-[#7a686e] font-normal ml-1.5">
                      (₹{Number(product.price || 0).toLocaleString("en-IN")} each)
                    </span>
                  </p>
                  <div className="flex items-center gap-3 mt-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => moveToSaved(product.id)}
                      className="min-h-[32px] font-semibold text-[#2b1820] underline underline-offset-2 hover:text-[#9f2b4e]"
                    >
                      Move to Saved
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      className="min-h-[32px] text-[#6e5860] hover:text-[#1e1619]"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => updateQty(product.id, -1)}
                    className="w-10 h-10 rounded-full bg-[#f5ece8] border border-[#e3cdc6] text-[#1e1619] font-semibold active:scale-95 transition"
                  >
                    -
                  </button>
                  <span className="w-6 text-center text-sm font-bold text-[#1e1619]">{qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => updateQty(product.id, 1)}
                    className="w-10 h-10 rounded-full bg-[#f5ece8] border border-[#e3cdc6] text-[#1e1619] font-semibold active:scale-95 transition"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
            <div className="silk-card rounded-3xl p-4 space-y-1.5 text-[#1e1619]">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#5c4f54]">Estimated Subtotal</span>
                <span className="text-lg font-bold text-[#1e1619]">
                  ₹{Number(cartTotal || 0).toLocaleString("en-IN")}
                </span>
              </div>
              <p className="text-[11px] text-[#6e5860]">
                Inclusive of taxes · Pair bouquets, tops &amp; charms in one Shiprocket parcel.
              </p>
            </div>
            <Link
              href="/checkout"
              className="block w-full text-center py-4 rounded-2xl velvet-btn-primary font-semibold text-sm tracking-wide transition"
            >
              Proceed to Checkout · ₹{Number(cartTotal || 0).toLocaleString("en-IN")}
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
