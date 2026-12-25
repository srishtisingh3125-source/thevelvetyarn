"use client";
import { useEffect, useState } from "react";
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
    <main>
      <Header />
      <div className="max-w-5xl mx-auto px-3 py-5">
        <h1 className="text-xl font-serif font-bold mb-4">Saved Pieces</h1>
        {items.length === 0 ? (
          <p className="bg-white rounded-2xl p-8 text-center text-sm text-zinc-500">Tap the heart on any crochet piece to save it here.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{items.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        )}
      </div>
    </main>
  );
}
