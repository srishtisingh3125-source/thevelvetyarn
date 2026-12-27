"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import { Product, supabase } from "@/lib/supabase";
import { useStore } from "@/context/StoreContext";

export default function SavedPage() {
  const { wishlistIds } = useStore();
  const [items, setItems] = useState<Product[]>([]);
  useEffect(() => {
    if (!wishlistIds.length) { setItems([]); return; }
    supabase.from("products").select("*").in("id", wishlistIds).then(({ data }) => setItems(data ?? []));
  }, [wishlistIds]);

 return (
    <main className="min-h-screen bg-rose-50/30 pb-12">
      <Header showBack backHref="/" />
      <div className="max-w-5xl mx-auto px-3 sm:px-4 py-5 space-y-4">
        <div className="flex items-baseline justify-between">
          <h1 className="text-2xl font-serif font-bold text-zinc-900">Saved Pieces</h1>
          <span className="text-xs text-zinc-500">{items.length} saved</span>
        </div>
        {items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-rose-100 p-8 text-center space-y-3">
            <p className="text-sm text-zinc-500">
              Tap the heart on any crochet piece—or use <strong>Move to Saved</strong> in your cart—to keep it here.
            </p>
            <Link
              href="/"
              className="inline-block px-5 py-2.5 rounded-full bg-zinc-900 text-white text-sm font-semibold"
            >
              Explore Crochet Drops
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
