"use client";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import CategoryBar from "@/components/CategoryBar";
import ProductCard from "@/components/ProductCard";
import { Product, SOCIAL_LINKS, SUBCATEGORIES, supabase } from "@/lib/supabase";

const EDITORIAL_CATEGORIES = [
  {
    category: "For Her",
    image: "/landing/for-her.jpg",
    alt: "For Her — handmade crochet wearables and accessories",
  },
  {
    category: "For Him",
    image: "/landing/for-him.jpg",
    alt: "For Him — handcrafted crochet scarves and accents",
  },
  {
    category: "Aesthetic Decors",
    image: "/landing/aesthetic-decors.jpg",
    alt: "Aesthetic Decors — woven wall hangings and cozy home pieces",
  },
  {
    category: "Aesthetic Gifts",
    image: "/landing/aesthetic-gifts.jpg",
    alt: "Aesthetic Gifts — crochet bouquets, plushies and gift hampers",
  },
] as const;

function InstagramMark({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function YouTubeMark({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
      <rect x="2.5" y="5" width="19" height="14" rx="4" />
      <path d="M10 9.5L15 12L10 14.5V9.5Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCat, setActiveCat] = useState("For You");
  const [activeSub, setActiveSub] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"new" | "low" | "high">("new");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false })
      .then((p) => {
        if (!active) return;
        if (p.error) console.error("Products fetch error:", p.error);
        setProducts(p.data ?? []);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectCategory = (cat: string, scrollToGrid = false) => {
    setActiveCat(cat);
    setActiveSub("All");
    if (scrollToGrid) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const currentSubs = useMemo(() => {
    if (activeCat === "For You") return [];
    const targetCat = activeCat.trim().toLowerCase();
    const populated = new Set(
      products
        .filter((p) => (p.category ?? "").trim().toLowerCase() === targetCat)
        .map((p) => (p.subcategory ?? "").trim().toLowerCase())
        .filter(Boolean)
    );
    return (SUBCATEGORIES[activeCat] ?? []).filter((sub) =>
      populated.has(sub.trim().toLowerCase())
    );
  }, [products, activeCat]);

  const filtered = useMemo(() => {
    let list = [...products];
    if (activeCat !== "For You") {
      const target = activeCat.trim().toLowerCase();
      list = list.filter((p) => (p.category ?? "").trim().toLowerCase() === target);
      if (activeSub !== "All") {
        const subTarget = activeSub.trim().toLowerCase();
        list = list.filter(
          (p) => (p.subcategory ?? "").trim().toLowerCase() === subTarget
        );
      }
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.category ?? "").toLowerCase().includes(q) ||
          (p.subcategory ?? "").toLowerCase().includes(q)
      );
    }
    if (sort === "low") list.sort((a, b) => a.price - b.price);
    if (sort === "high") list.sort((a, b) => b.price - a.price);
    return list;
  }, [products, activeCat, activeSub, search, sort]);

  const showLandingShowcase = activeCat === "For You" && !search.trim();

  return (
    <main className="atelier-scroll-pad">
      <Header search={search} onSearch={setSearch} />
      <CategoryBar active={activeCat} onSelect={(cat) => handleSelectCategory(cat)} />

      {showLandingShowcase && (
        <section className="max-w-5xl mx-auto px-0 sm:px-3.5 pt-0 sm:pt-4 space-y-2 sm:space-y-4">
          {EDITORIAL_CATEGORIES.map((item, idx) => (
            <div
              key={item.category}
              className="relative w-full aspect-[16/9] overflow-hidden sm:rounded-3xl bg-[#f7f2ea] border-b border-[#ead8d2] sm:border"
            >
              <Image
                src={item.image}
                alt={item.alt}
                fill
                priority={idx < 2}
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => handleSelectCategory(item.category, true)}
                className="absolute left-5 sm:left-10 bottom-4 sm:bottom-8 inline-flex items-center gap-1.5 px-4 sm:px-6 py-2 sm:py-2.5 rounded-full bg-[#2b1820]/90 hover:bg-[#9f2b4e] text-[#fdf7f8] text-xs sm:text-sm font-semibold tracking-wide shadow-md active:scale-95 transition"
              >
                Explore
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            </div>
          ))}

          {/* About Brand & Founder — links to animated founder story page */}
          <Link
            href="/about"
            aria-label="Read About Brand and Founder"
            className="block relative w-full aspect-[16/9] overflow-hidden sm:rounded-3xl bg-[#f7f2ea] border-b border-[#ead8d2] sm:border group"
          >
            <Image
              src="/landing/about-founder.jpg"
              alt="About Brand & Founder — The Velvet Yarn"
              fill
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-cover transition duration-500 group-hover:scale-[1.02]"
            />
          </Link>

          {/* Connect With Us — actionable Instagram & YouTube buttons */}
          <div className="relative w-full aspect-[16/9] overflow-hidden sm:rounded-3xl bg-[#f7f2ea] border-b border-[#ead8d2] sm:border">
            <Image
              src="/landing/connect-with-us.jpg"
              alt="Connect With Us on Instagram and YouTube"
              fill
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-cover"
            />
            <div className="absolute left-5 sm:left-12 bottom-4 sm:bottom-9 flex items-center gap-2.5">
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 sm:px-5 py-2 rounded-full bg-white/92 hover:bg-white border border-[#e3cdc6] text-[#1e1619] text-xs sm:text-sm font-semibold shadow-sm active:scale-95 transition"
              >
                <InstagramMark className="w-4 h-4 text-[#9f2b4e]" />
                Instagram
              </a>
              <a
                href={SOCIAL_LINKS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 sm:px-5 py-2 rounded-full bg-white/92 hover:bg-white border border-[#e3cdc6] text-[#1e1619] text-xs sm:text-sm font-semibold shadow-sm active:scale-95 transition"
              >
                <YouTubeMark className="w-4 h-4 text-[#b84a39]" />
                YouTube
              </a>
            </div>
          </div>
        </section>
      )}

      {!showLandingShowcase && (
      <section className="max-w-5xl mx-auto px-0 sm:px-3.5 pt-6">
        <div className="flex items-center justify-between mb-3 px-3.5 sm:px-0">
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1e1619]">
            {activeCat === "For You" ? "Search Results" : activeCat}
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

        {currentSubs.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar px-3.5 sm:px-0 pb-3.5">
            {["All", ...currentSubs].map((sub) => {
              const selected = activeSub === sub;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setActiveSub(sub)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                    selected
                      ? "bg-[#2b1820] text-[#fdf7f8] border-[#2b1820]"
                      : "bg-white text-[#4a3940] border-[#e3cdc6] hover:border-[#9f2b4e]"
                  }`}
                >
                  {sub}
                </button>
              );
            })}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-0 sm:gap-3.5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="aspect-[3/4] bg-[#f4eae6] border-r border-b border-[#ead8d2] animate-pulse"
              />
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
      )}
    </main>
  );
}