"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Maximize2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import { useStore } from "@/context/StoreContext";
import { Product, supabase } from "@/lib/supabase";

function extractImages(product: Product | null): string[] {
  if (!product) return [];
  const p = product as Product & {
    images?: string[] | null;
    gallery?: string[] | null;
    image?: string | null;
  };
  const list = [
    ...(Array.isArray(p.images) ? p.images : []),
    ...(Array.isArray(p.gallery) ? p.gallery : []),
    p.image_url,
    p.image,
  ]
    .map((u) => (typeof u === "string" ? u.trim() : ""))
    .filter(Boolean);
  return Array.from(new Set(list));
}

function formatShippingRange() {
  const now = new Date();
  const start = new Date(now);
  const end = new Date(now);
  start.setDate(now.getDate() + 7);
  end.setDate(now.getDate() + 9);
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  return `${fmt(start)} – ${fmt(end)} (7–9 days)`;
}

export default function ProductDetailPage() {
  const params = useParams<{ id?: string }>();
  const productId = params?.id ? decodeURIComponent(String(params.id)) : "";
  const router = useRouter();
  const { user, openAuthModal, addToCart, toggleWishlist, wishlistIds } = useStore() as any;

  const [product, setProduct] = useState<Product | null>(null);
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [fitMode, setFitMode] = useState<"fill" | "fit">("fit");

  useEffect(() => {
    if (!productId) {
      setLoading(false);
      setErrorMsg("Missing product ID.");
      return;
    }

    let active = true;
    setLoading(true);
    setErrorMsg(null);
    setSlideIdx(0);

    (async () => {
      try {
        const { data: current, error } = await supabase
          .from("products")
          .select("*")
          .eq("id", productId)
          .maybeSingle();

        if (!active) return;

        if (error) {
          setErrorMsg(error.message || "Could not load this product.");
          setProduct(null);
          setLoading(false);
          return;
        }

        const resolved = (current as Product) ?? null;
        setProduct(resolved);

        const { data: allRows } = await supabase
          .from("products")
          .select("*")
          .neq("id", productId)
          .limit(12);

        if (!active) return;
        const pool = (allRows as Product[]) ?? [];
        const sameCat = resolved
          ? pool.filter(
              (item) =>
                (item.category || "").toLowerCase() ===
                (resolved.category || "").toLowerCase()
            )
          : [];
        const ordered = [...sameCat, ...pool.filter((item) => !sameCat.includes(item))];
        setSuggestions(ordered.slice(0, 8));
      } catch (err: any) {
        if (!active) return;
        setErrorMsg(err?.message || "Unexpected error loading product.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [productId]);

  const images = useMemo(() => extractImages(product), [product]);
  const shippingLabel = useMemo(() => formatShippingRange(), []);

  if (loading) {
    return (
      <main className="min-h-screen velvet-atelier-bg text-[#1e1619] pb-28">
        <Header showBack backHref="/" />
        <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 aspect-[4/5] silk-card rounded-3xl animate-pulse" />
          <div className="lg:col-span-5 h-96 silk-card rounded-3xl animate-pulse" />
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-screen velvet-atelier-bg text-[#1e1619] pb-28">
        <Header showBack backHref="/" />
        <div className="max-w-xl mx-auto px-4 py-16 text-center silk-card rounded-3xl mt-8 space-y-3">
          <h1 className="text-2xl font-serif font-semibold">Piece not found</h1>
          {errorMsg && <p className="text-xs text-[#6e5860]">{errorMsg}</p>}
          <Link href="/" className="inline-block velvet-btn-primary px-6 py-2.5 rounded-full text-sm">
            Back to Atelier
          </Link>
        </div>
      </main>
    );
  }

  const pAny = product as any;
  const price = Number(pAny.price || 0);
  const mrp = Number(pAny.original_price || pAny.mrp || 0);
  const discount = mrp > price && price > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const isSaved = Array.isArray(wishlistIds) && wishlistIds.includes(product.id);
  const isSoldOut = Boolean(pAny.is_sold_out);

  return (
    <main className="min-h-screen velvet-atelier-bg text-[#1e1619] pb-28">
      <Header showBack backHref="/" />

      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-6 lg:py-10 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
          <div className="lg:col-span-7 space-y-3">
            <div className="relative silk-card rounded-[28px] overflow-hidden bg-[#f7efe9] aspect-[4/5] sm:aspect-[5/4] flex items-center justify-center">
              <img
                src={images[slideIdx] || "/placeholder.png"}
                alt={`${product.title} view ${slideIdx + 1}`}
                className={`w-full h-full transition duration-500 ${
                  fitMode === "fit" ? "object-contain p-4 sm:p-6" : "object-cover"
                } ${isSoldOut ? "opacity-65 grayscale" : ""}`}
              />

              {discount > 0 && (
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#4b1d2e] text-[#fdf7f8] text-[11px] font-semibold tracking-wider uppercase">
                  {discount}% Savings
                </span>
              )}

              <button
                type="button"
                onClick={() => setFitMode((m) => (m === "fit" ? "fill" : "fit"))}
                className="absolute bottom-4 right-4 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur border border-[#e3cdc6] text-[11px] font-medium text-[#2b1820] flex items-center gap-1.5 shadow-xs hover:bg-white transition"
              >
                <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                {fitMode === "fit" ? "Full Frame" : "Fit Photo"}
              </button>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((i) => (i - 1 + images.length) % images.length)}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 border border-[#e3cdc6] flex items-center justify-center shadow-sm hover:bg-white transition"
                  >
                    <ChevronLeft className="w-5 h-5" strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((i) => (i + 1) % images.length)}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 border border-[#e3cdc6] flex items-center justify-center shadow-sm hover:bg-white transition"
                  >
                    <ChevronRight className="w-5 h-5" strokeWidth={1.6} />
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {images.map((src, i) => (
                  <button
                    key={`${src}-${i}`}
                    type="button"
                    onClick={() => setSlideIdx(i)}
                    className={`w-20 h-20 rounded-2xl overflow-hidden border-2 shrink-0 bg-white transition ${
                      i === slideIdx
                        ? "border-[#4b1d2e]"
                        : "border-[#ead8d2] opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img src={src} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-24 silk-card rounded-[28px] p-6 sm:p-8 space-y-6">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#9f2b4e] font-semibold">
                  {product.category || "Atelier Edition"}
                </span>
                <span className="text-[11px] px-3 py-1 rounded-full bg-[#f7ece8] text-[#4b1d2e] font-medium">
                  {isSoldOut ? "Sold Out" : "Made to Order · In Stock"}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-serif font-semibold leading-tight text-[#1e1619]">
                {product.title}
              </h1>

              <div className="flex items-baseline gap-3 pt-1">
                <span className="text-2xl font-semibold text-[#1e1619]">
                  ₹{price.toLocaleString("en-IN")}
                </span>
                {mrp > price && (
                  <span className="text-sm text-[#8a797f] line-through">
                    ₹{mrp.toLocaleString("en-IN")}
                  </span>
                )}
                <span className="text-xs text-[#6e5860]">Inclusive of taxes</span>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#4a3940] whitespace-pre-line border-t border-[#f0e3de] pt-4">
              {pAny.description ||
                "Hand-crocheted in small batches using plush, curated yarns. Subtle variations in tension and dye lot are the signature of authentic slow craft."}
            </p>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#faf5f2] border border-[#ead8d2]">
                <Truck className="w-4 h-4 text-[#9f2b4e] shrink-0 mt-0.5" strokeWidth={1.6} />
                <div>
                  <p className="font-semibold text-[#1e1619]">Shiprocket Express · {shippingLabel}</p>
                  <p className="text-[#5c4f54]">Insured pan-India dispatch with live tracking.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#faf5f2] border border-[#ead8d2]">
                <ShieldCheck className="w-4 h-4 text-[#4b1d2e] shrink-0 mt-0.5" strokeWidth={1.6} />
                <div>
                  <p className="font-semibold text-[#1e1619]">7-Day Post-Delivery Refund Window</p>
                  <p className="text-[#5c4f54]">
                    Eligible within 7 days from delivered date in original packaging.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={isSoldOut}
                  onClick={() => addToCart(product)}
                  className="flex-1 py-3.5 px-4 rounded-2xl border border-[#2b1820] bg-white hover:bg-[#faf5f2] text-[#1e1619] text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-40 transition"
                >
                  <ShoppingBag className="w-4 h-4" strokeWidth={1.6} />
                  Add to Bag
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Save to wishlist"
                  className={`w-13 rounded-2xl border flex items-center justify-center transition ${
                    isSaved
                      ? "bg-[#fde8ef] border-[#d99ab0] text-[#9f2b4e]"
                      : "bg-white border-[#e3cdc6] text-[#4a3940] hover:bg-[#faf5f2]"
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isSaved ? "fill-current" : ""}`} strokeWidth={1.6} />
                </button>
              </div>

              <button
                type="button"
                disabled={isSoldOut}
                onClick={() => {
                  if (!user) {
                    openAuthModal("Sign in with Gmail to buy this piece");
                    return;
                  }
                  if (isSoldOut) return;
                  try {
                    sessionStorage.setItem("tvy_buy_now", JSON.stringify([{ product, qty: 1 }]));
                  } catch {}
                  router.push("/checkout?buyNow=1");
                }}
                className="w-full py-4 rounded-2xl velvet-btn-primary text-sm font-semibold tracking-wide disabled:opacity-40 transition"
              >
                {isSoldOut ? "Sold Out" : `Acquire Now · ₹${price.toLocaleString("en-IN")}`}
              </button>
            </div>
          </div>
        </div>

        {suggestions.length > 0 && (
          <section className="space-y-5 pt-4 border-t border-[#e6d2cb]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#9f2b4e]" strokeWidth={1.6} />
                <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-[#1e1619]">
                  Curated For Your Edit
                </h2>
              </div>
              <Link href="/" className="text-xs font-semibold text-[#9f2b4e] underline underline-offset-4">
                View All
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 sm:gap-5">
              {suggestions.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}