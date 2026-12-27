"use client";
import Link from "next/link";
import Header from "@/components/Header";
import { useStore } from "@/context/StoreContext";

export default function CartPage() {
  const { cart, updateQty, removeFromCart, moveToSaved, cartTotal } = useStore();
 return (
    <main className="min-h-screen bg-rose-50/30 pb-12">
      <Header showBack backHref="/" />
      <div className="max-w-xl mx-auto px-3 sm:px-4 py-5 space-y-3">
        <div className="flex items-baseline justify-between">
          <h1 className="text-2xl font-serif font-bold text-zinc-900">Your Cart</h1>
          <Link href="/saved" className="text-xs font-semibold text-rose-700 underline underline-offset-2">
            View Saved
          </Link>
        </div>
        {cart.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center text-sm text-zinc-500">
            Your cart is empty. <Link href="/" className="underline text-zinc-900">Explore crochet drops</Link>
          </div>
        ) : (
          <>
            {cart.map(({ product, qty }) => (
              <div key={product.id} className="bg-white rounded-2xl p-3 flex items-center gap-3">
                <img src={product.image_url} alt={product.title} className="w-16 h-16 rounded-xl object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{product.title}</p>
                  <p className="text-xs font-bold mt-0.5">₹{product.price}</p>
                  <div className="flex items-center gap-3 mt-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => moveToSaved(product.id)}
                      className="font-medium text-zinc-800 underline underline-offset-2 hover:text-rose-600"
                    >
                      Move to Saved
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      className="text-zinc-400 hover:text-zinc-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => updateQty(product.id, -1)} className="w-7 h-7 rounded-full bg-zinc-100">-</button>
                  <span className="text-sm font-semibold">{qty}</span>
                  <button type="button" onClick={() => updateQty(product.id, 1)} className="w-7 h-7 rounded-full bg-zinc-100">+</button>
                </div>
              </div>
            ))}
            <div className="bg-white rounded-2xl p-4 flex items-center justify-between">
              <span className="font-semibold">Total</span>
              <span className="text-lg font-bold">₹{cartTotal}</span>
            </div>
            <Link href="/checkout" className="block w-full text-center py-3.5 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-sm shadow-sm active:scale-[0.99] transition">
              Proceed to Checkout
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
