"use client";
import Link from "next/link";
import Header from "@/components/Header";
import { useStore } from "@/context/StoreContext";

export default function CartPage() {
  const { cart, updateQty, removeFromCart, moveToSaved, cartTotal } = useStore();
 return (
    <main className="min-h-screen velvet-atelier-bg text-[#1e1619] pb-28">
      <Header showBack backHref="/" />
      <div className="max-w-xl mx-auto px-3.5 sm:px-4 py-6 space-y-3.5">
        <div className="flex items-baseline justify-between">
          <h1 className="text-2xl font-serif font-bold text-[#1e1619]">Your Cart</h1>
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
                className="silk-card rounded-3xl p-3.5 flex items-center gap-3.5 text-[#1e1619]"
              >
                <img
                  src={product.image_url}
                  alt={product.title}
                  className="w-16 h-16 rounded-2xl object-cover border border-[#ead8d2] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#1e1619] truncate">{product.title}</p>
                  <p className="text-xs font-bold text-[#9f2b4e] mt-0.5">₹{product.price}</p>
                  <div className="flex items-center gap-3 mt-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => moveToSaved(product.id)}
                      className="font-semibold text-[#2b1820] underline underline-offset-2 hover:text-[#9f2b4e]"
                    >
                      Move to Saved
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      className="text-[#6e5860] hover:text-[#1e1619]"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateQty(product.id, -1)}
                    className="w-8 h-8 rounded-full bg-[#f5ece8] border border-[#e3cdc6] text-[#1e1619] font-semibold"
                  >
                    -
                  </button>
                  <span className="w-5 text-center text-sm font-bold text-[#1e1619]">{qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(product.id, 1)}
                    className="w-8 h-8 rounded-full bg-[#f5ece8] border border-[#e3cdc6] text-[#1e1619] font-semibold"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
            <div className="silk-card rounded-3xl p-4 flex items-center justify-between text-[#1e1619]">
              <span className="font-semibold text-[#5c4f54]">Total</span>
              <span className="text-lg font-bold text-[#1e1619]">₹{cartTotal}</span>
            </div>
            <Link
              href="/checkout"
              className="block w-full text-center py-3.5 rounded-2xl velvet-btn-primary font-semibold text-sm shadow-sm active:scale-[0.99] transition"
            >
              Proceed to Checkout
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
