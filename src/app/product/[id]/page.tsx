"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
ChevronLeft,
  ChevronRight,
  Heart,
  Maximize2,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  X,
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
  const [fullScreenOpen, setFullScreenOpen] = useState(false);
  const [activeSheet, setActiveSheet] = useState<"details" | "shipping" | null>(null);
  const galleryRef = useRef<HTMLDivElement | null>(null);

  const scrollToSlide = (idx: number) => {
    setSlideIdx(idx);
    const el = galleryRef.current;
    if (el) {
      el.scrollTo({ left: idx * el.clientWidth, behavior: "smooth" });
    }
  };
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
      <div className="fixed top-0 inset-x-0 z-40 lg:sticky">
        <Header showBack backHref="/" transparent />
      </div>

      <div className="max-w-6xl mx-auto px-0 sm:px-6 pt-0 lg:py-10 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-10 items-start">
          <div className="lg:col-span-7 space-y-3">
            <div className="relative w-full h-[55svh] sm:h-auto sm:aspect-[5/4] sm:rounded-[28px] sm:silk-card overflow-hidden bg-[#f7efe9]">
              <div
                ref={galleryRef}
                onScroll={(e) => {
                  if (images.length <= 1) return;
                  const el = e.currentTarget;
                  const next = Math.round(el.scrollLeft / el.clientWidth);
                  if (next !== slideIdx) setSlideIdx(next);
                }}
                className="flex w-full h-full overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth"
              >
                {(images.length ? images : ["/placeholder.png"]).map((src, i) => (
                  <button
                    key={`${src}-${i}`}
                    type="button"
                    onClick={() => {
                      setSlideIdx(i);
                      setFullScreenOpen(true);
                    }}
                    className="w-full h-full shrink-0 snap-center block focus:outline-none"
                    aria-label={`Open ${product.title} photo ${i + 1} full screen`}
                  >
                    <img
                      src={src}
                      alt={`${product.title} view ${i + 1}`}
                      className={`w-full h-full object-cover ${
                        isSoldOut ? "opacity-65 grayscale" : ""
                      }`}
                    />
                  </button>
                ))}
              </div>

              {discount > 0 && (
                <span className="absolute top-20 lg:top-4 left-4 z-10 px-3 py-1 rounded-full bg-[#4b1d2e]/95 text-[#fdf7f8] text-[11px] font-semibold tracking-wider uppercase shadow-xs">
                  {discount}% Savings
                </span>
              )}

              <button
                type="button"
                onClick={() => setFullScreenOpen(true)}
                className="absolute bottom-4 right-4 z-10 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur border border-[#e3cdc6] text-[11px] font-medium text-[#2b1820] flex items-center gap-1.5 shadow-xs hover:bg-white transition"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#3b5b7a]" strokeWidth={1.8} />
                Full Screen
              </button>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => scrollToSlide((slideIdx - 1 + images.length) % images.length)}
                    aria-label="Previous photo"
                    className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/90 border border-[#e3cdc6] items-center justify-center shadow-sm hover:bg-white transition"
                  >
                    <ChevronLeft className="w-5 h-5" strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSlide((slideIdx + 1) % images.length)}
                    aria-label="Next photo"
                    className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/90 border border-[#e3cdc6] items-center justify-center shadow-sm hover:bg-white transition"
                  >
                    <ChevronRight className="w-5 h-5" strokeWidth={1.6} />
                  </button>

                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 bg-black/35 backdrop-blur-xs px-2.5 py-1.5 rounded-full">
                    {images.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        aria-label={`View photo ${i + 1}`}
                        onClick={() => scrollToSlide(i)}
                        className={`h-1.5 rounded-full transition-all ${
                          i === slideIdx ? "w-5 bg-white" : "w-1.5 bg-white/55"
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto px-3.5 sm:px-0 pb-1">
                {images.map((src, i) => (
                  <button
                    key={`${src}-${i}`}
                    type="button"
                    onClick={() => scrollToSlide(i)}
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 shrink-0 bg-white transition ${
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

          <div className="lg:col-span-5 lg:sticky lg:top-24 -mt-5 lg:mt-0 relative z-10 silk-card rounded-t-[28px] lg:rounded-[28px] p-6 sm:p-8 space-y-6">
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

            <div className="border-t border-b border-[#e6d7d2] divide-y divide-[#e6d7d2]">
              <button
                type="button"
                onClick={() => setActiveSheet("details")}
                className="w-full py-4 flex items-center justify-between text-left group transition"
              >
                <span className="text-lg font-normal text-[#1e1619] group-hover:text-[#9f2b4e] transition">
                  Product Details
                </span>
                <Plus className="w-5 h-5 text-[#1e1619] group-hover:text-[#9f2b4e] transition" strokeWidth={1.5} />
              </button>

              <button
                type="button"
                onClick={() => setActiveSheet("shipping")}
                className="w-full py-4 flex items-center justify-between text-left group transition"
              >
                <span className="text-lg font-normal text-[#1e1619] group-hover:text-[#9f2b4e] transition">
                  Packaging, Shipping &amp; Returns
                </span>
                <Plus className="w-5 h-5 text-[#1e1619] group-hover:text-[#9f2b4e] transition" strokeWidth={1.5} />
              </button>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={isSoldOut}
                  onClick={() => addToCart(product)}
                  className="flex-1 py-3.5 px-4 rounded-2xl border border-[#2b1820] bg-white hover:bg-[#faf5f2] text-[#1e1619] text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-40 transition"
                >
                  <ShoppingBag className="w-4 h-4 text-[#b85a3a]" strokeWidth={1.9} />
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
                <Sparkles className="w-4 h-4 text-[#c88a2e]" strokeWidth={1.9} />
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

      {fullScreenOpen && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
          <div className="flex items-center justify-between px-4 py-3.5 text-white">
            <span className="text-xs font-medium tracking-wider uppercase text-white/80">
              {images.length > 1 ? `${slideIdx + 1} / ${images.length}` : product.title}
            </span>
            <button
              type="button"
              onClick={() => setFullScreenOpen(false)}
              aria-label="Close full screen"
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition"
            >
              <X className="w-5 h-5" strokeWidth={2} />
            </button>
          </div>

          <div
            onScroll={(e) => {
              if (images.length <= 1) return;
              const el = e.currentTarget;
              const next = Math.round(el.scrollLeft / el.clientWidth);
              if (next !== slideIdx) setSlideIdx(next);
            }}
            className="flex-1 flex overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth items-center"
          >
            {(images.length ? images : ["/placeholder.png"]).map((src, i) => (
              <div
                key={`fs-${src}-${i}`}
                className="w-full h-full shrink-0 snap-center flex items-center justify-center p-2"
              >
                <img
                  src={src}
                  alt={`${product.title} full screen ${i + 1}`}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
            ))}
          </div>

          {images.length > 1 && (
            <div className="flex items-center justify-center gap-1.5 py-4">
              {images.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all ${
                    i === slideIdx ? "w-5 bg-white" : "w-1.5 bg-white/40"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {activeSheet && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <button
            type="button"
            aria-label="Close details drawer"
            onClick={() => setActiveSheet(null)}
            className="fixed inset-0 bg-[#1e1619]/40 backdrop-blur-[2px]"
          />
          <div className="atelier-drawer-up relative z-10 w-full max-w-xl min-h-[48vh] max-h-[70vh] overflow-y-auto bg-[#fffcfa] rounded-t-[32px] border-t border-x border-[#ead8d2] shadow-[0_-20px_50px_-15px_rgba(30,22,25,0.28)] px-6 pt-3 pb-10">
            <div className="w-11 h-1 rounded-full bg-[#dfd0ca] mx-auto mb-5" />

            <div className="flex items-center justify-between border-b border-[#efe3de] pb-3.5 mb-5">
              <h2 className="text-2xl font-bold text-[#1e1619]">
                {activeSheet === "details" ? "Product Details" : "Packaging, Shipping & Returns"}
              </h2>
              <button
                type="button"
                onClick={() => setActiveSheet(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-full bg-[#f5ece8] hover:bg-[#ead8d2] flex items-center justify-center text-[#1e1619] transition"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>

            {activeSheet === "details" ? (
              <div className="space-y-4 text-base font-normal leading-relaxed text-[#4a3940]">
                <p className="whitespace-pre-line">
                  {pAny.description ||
                    "Hand-crocheted in small batches using plush, curated yarns. Subtle variations in tension and dye lot are the signature of authentic slow craft."}
                </p>
                <ul className="space-y-2 text-sm text-[#5c4f54] border-t border-[#f0e3de] pt-4">
                  <li>• Category: <strong className="font-bold text-[#1e1619]">{product.category || "Atelier Edition"}</strong></li>
                  <li>• Craft: Hand-stitched in India in small batches</li>
                  <li>• Care: Gentle hand wash in cold water; lay flat to dry</li>
                </ul>
              </div>
            ) : (
              <div className="space-y-4 text-sm font-normal text-[#4a3940]">
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#faf5f2] border border-[#ead8d2]">
                  <Truck className="w-5 h-5 text-[#4a6b5d] shrink-0 mt-0.5" strokeWidth={1.9} />
                  <div className="space-y-1">
                    <p className="text-base font-bold text-[#1e1619]">
                      Tracked Express Delivery · {shippingLabel}
                    </p>
                    <p className="text-[#5c4f54]">
                      Insured pan-India dispatch with live AWB tracking sent to your registered email.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#faf5f2] border border-[#ead8d2]">
                  <ShieldCheck className="w-5 h-5 text-[#6b4c7a] shrink-0 mt-0.5" strokeWidth={1.9} />
                  <div className="space-y-1">
                    <p className="text-base font-bold text-[#1e1619]">
                      7-Day Post-Delivery Refund Window
                    </p>
                    <p className="text-[#5c4f54]">
                      Eligible within 7 days from the delivered date for unused items in original packaging or verified transit damage.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}