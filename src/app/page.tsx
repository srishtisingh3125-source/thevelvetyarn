"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import CategoryBar from "@/components/CategoryBar";
import StoryCarousel from "@/components/StoryCarousel";
import ProductCard from "@/components/ProductCard";
import { Banner, Product, supabase } from "@/lib/supabase";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [activeCat, setActiveCat] = useState("For You");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"new" | "low" | "high">("new");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase
        .from("banners")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
    ]).then(([p, b]) => {
      if (!active) return;
      if (p.error) console.error("Products fetch error:", p.error);
      if (b.error) console.error("Banners fetch error:", b.error);
      setProducts(p.data ?? []);
      setBanners(b.data ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    let list = [...products];
    if (activeCat === "Sale") {
      list = list.filter((p) => p.original_price && p.original_price > p.price);
    } else if (activeCat !== "For You") {
      const target = activeCat.trim().toLowerCase();
      list = list.filter((p) => (p.category ?? "").trim().toLowerCase() === target);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      );
    }
    if (sort === "low") list.sort((a, b) => a.price - b.price);
    if (sort === "high") list.sort((a, b) => b.price - a.price);
    return list;
  }, [products, activeCat, search, sort]);

  return (
    <main>
      <Header search={search} onSearch={setSearch} />
      <CategoryBar active={activeCat} onSelect={setActiveCat} />
      <StoryCarousel banners={banners} onSelectCategory={setActiveCat} />

      <section className="max-w-5xl mx-auto px-3.5 pt-6">
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1e1619]">
            {activeCat === "For You" ? "Trending Drops" : activeCat}
          </h2>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as "new" | "low" | "high")}
            className="text-xs font-semibold text-[#1e1619] bg-white border border-[#e3cdc6] focus:border-[#9f2b4e] rounded-full px-3.5 py-1.5 outline-none shadow-2xs"
          >
            <option value="new">Newest</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-72 silk-card rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="silk-card rounded-3xl p-10 text-center text-sm text-[#5c4f54]">
            No crochet drops found in this category yet. Check back soon or add one from Admin!
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      <footer className="max-w-5xl mx-auto px-4 pt-12 pb-8 text-center text-xs text-[#5c4f54] space-y-2.5">
        <p className="font-serif text-sm font-semibold text-[#1e1619]">
          The Velvet Yarn · 30K+ Community on Instagram
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/privacy" className="underline text-[#4a3940] hover:text-[#9f2b4e]">
            Privacy Policy
          </Link>
          <Link href="/terms" className="underline text-[#4a3940] hover:text-[#9f2b4e]">
            Terms &amp; Conditions
          </Link>
          <a href="mailto:support@thevelvetyarn.com" className="underline text-[#4a3940] hover:text-[#9f2b4e]">
            support@thevelvetyarn.com
          </a>
        </div>
      </footer>
    </main>
  );
}