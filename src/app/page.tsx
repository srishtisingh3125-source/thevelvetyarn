"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Camera, ShieldCheck, Sparkles, Truck } from "lucide-react";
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
    <main className="atelier-scroll-pad">
      <Header search={search} onSearch={setSearch} />
      <CategoryBar active={activeCat} onSelect={setActiveCat} />
      <StoryCarousel banners={banners} onSelectCategory={setActiveCat} />

      <section className="max-w-5xl mx-auto px-0 sm:px-3.5 pt-5">
        <div className="flex items-center justify-between mb-3 px-3.5 sm:px-0">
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
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-0 sm:gap-3.5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[3/4] bg-[#f4eae6] border-r border-b border-[#ead8d2] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mx-3.5 sm:mx-0 silk-card rounded-3xl p-10 text-center text-sm text-[#5c4f54]">
            No crochet drops found in this category yet. Check back soon or add one from Admin!
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-0 sm:gap-3.5 border-t border-[#ead8d2] sm:border-t-0">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      <footer className="max-w-5xl mx-auto px-3.5 pt-12 pb-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="silk-card rounded-2xl p-3.5 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-[#c88a2e] shrink-0 mt-0.5" strokeWidth={1.9} />
            <div>
              <p className="font-semibold text-[#1e1619]">Small-Batch Atelier Craft</p>
              <p className="text-[#5c4f54]">Hand-stitched bouquets, tops &amp; charms.</p>
            </div>
          </div>
          <div className="silk-card rounded-2xl p-3.5 flex items-start gap-2.5">
            <Truck className="w-4 h-4 text-[#4a6b5d] shrink-0 mt-0.5" strokeWidth={1.9} />
            <div>
              <p className="font-semibold text-[#1e1619]">Shiprocket Express</p>
              <p className="text-[#5c4f54]">7–9 day pan-India tracked dispatch.</p>
            </div>
          </div>
          <div className="silk-card rounded-2xl p-3.5 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#6b4c7a] shrink-0 mt-0.5" strokeWidth={1.9} />
            <div>
              <p className="font-semibold text-[#1e1619]">7-Day Refund Window</p>
              <p className="text-[#5c4f54]">Eligible from delivered date for unused/damaged items.</p>
            </div>
          </div>
        </div>

        <div className="silk-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5c4f54]">
          <div className="flex items-center gap-2.5 text-center sm:text-left">
            <span className="w-9 h-9 rounded-full bg-[#fde8ef] text-[#9f2b4e] flex items-center justify-center shrink-0">
              <Camera className="w-4 h-4" strokeWidth={1.7} />
            </span>
            <div>
              <p className="font-serif text-base font-semibold text-[#1e1619]">
                The Velvet Yarn · 30K+ Community
              </p>
              <p>Styled drops, custom gift edits &amp; behind-the-hook reels.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 font-medium">
            <Link href="/privacy" className="text-[#4a3940] hover:text-[#9f2b4e] underline underline-offset-4">
              Privacy
            </Link>
            <Link href="/terms" className="text-[#4a3940] hover:text-[#9f2b4e] underline underline-offset-4">
              Terms
            </Link>
            <Link href="/terms#refund-policy" className="text-[#4a3940] hover:text-[#9f2b4e] underline underline-offset-4">
              Refunds
            </Link>
            <a href="mailto:support@thevelvetyarn.com" className="text-[#9f2b4e] font-semibold hover:underline underline-offset-4">
              support@thevelvetyarn.com
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}