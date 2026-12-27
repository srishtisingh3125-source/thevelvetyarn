"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
  Zap,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Product } from "@/lib/supabase";
import { getShippingWindow } from "@/lib/shipping";

function getProductImages(product: Product | null): string[] {
  if (!product) return [];
  const p = product as Product & {
    images?: string[] | null;
    gallery?: string[] | null;
    image?: string | null;
  };

  const rawList: string[] = [];
  if (Array.isArray(p.images)) rawList.push(...p.images);
  if (Array.isArray(p.gallery)) rawList.push(...p.gallery);
  if (p.image_url) rawList.push(p.image_url);
  if (p.image) rawList.push(p.image);

  const cleaned = Array.from(
    new Set(rawList.map((u) => (typeof u === "string" ? u.trim() : "")).filter(Boolean))
  );
  return cleaned.length > 0 ? cleaned : ["/placeholder.png"];
}

export default function ProductDetailModal() {
  const router = useRouter();
  const store = useStore() as any;
  const product: Product | null = store.activeProduct ?? null;
  const closeProductModal: () => void = store.closeProductModal ?? (() => {});
  const { addToCart, toggleWishlist, wishlistIds } = store;

  const [activeIdx, setActiveIdx] = useState(0);
  const images = useMemo(() => getProductImages(product), [product]);

  useEffect(() => {
    setActiveIdx(0);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeProductModal();
      if (e.key === "ArrowRight" && images.length > 1) {
        setActiveIdx((i) => (i + 1) % images.length);
      }
      if (e.key === "ArrowLeft" && images.length > 1) {
        setActiveIdx((i) => (i - 1 + images.length) % images.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [product, images.length, closeProductModal]);

  if (!product) return null;

  const pAny = product as any;
  const price = Number(pAny.price || 0);
  const mrp = Number(pAny.mrp || pAny.compare_at_price || pAny.original_price || 0);
  const discountPct =
    mrp > price && price > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const isSaved = Array.isArray(wishlistIds) && wishlistIds.includes(product.id);
  const isSoldOut = Boolean(pAny.is_sold_out);
  const shipping = getShippingWindow(new Date());

  const prevSlide = () => setActiveIdx((i) => (i - 1 + images.length) % images.length);
  const nextSlide = () => setActiveIdx((i) => (i + 1) % images.length);

  const handleAdd = () => {
    const ok = addToCart(product);
    if (ok) closeProductModal();
  };

  const handleBuyNow = () => {
    const ok = addToCart(product);
    if (ok) {
      closeProductModal();
      router.push("/checkout?buyNow=1");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={closeProductModal}
      role="dialog"
      aria-modal="true"
      aria-label={product.title}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeProductModal}
          aria-label="Close product preview"
          className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/95 border border-zinc-200 text-zinc-800 flex items-center justify-center shadow hover:bg-zinc-100 active:scale-95 transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Image Carousel */}
        <div className="bg-rose-50/50 p-3 sm:p-5 flex flex-col justify-between">
          <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-white border border-rose-100">
            <img
              src={images[activeIdx]}
              alt={`${product.title} view ${activeIdx + 1}`}
              className="w-full h-full object-cover"
            />

            {discountPct > 0 && (
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-rose-600 text-white text-[11px] font-bold shadow">
                {discountPct}% OFF
              </span>
            )}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous image"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-zinc-900 flex items-center justify-center shadow active:scale-95 transition"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next image"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-zinc-900 flex items-center justify-center shadow active:scale-95 transition"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/45 px-2.5 py-1 rounded-full">
                  {images.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      aria-label={`View image ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === activeIdx ? "w-5 bg-white" : "w-1.5 bg-white/55"
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1">
              {images.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                    idx === activeIdx ? "border-zinc-900" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: E-Commerce Summary */}
        <div className="p-4 sm:p-6 overflow-y-auto flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap pr-8">
              {pAny.category && (
                <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700">
                  {pAny.category}
                </span>
              )}
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                  isSoldOut
                    ? "bg-zinc-100 text-zinc-500"
                    : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {isSoldOut ? "Sold Out" : "Handmade · In Stock"}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-serif font-bold text-zinc-900 leading-snug">
              {product.title}
            </h2>

            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-bold text-zinc-900">
                ₹{price.toLocaleString("en-IN")}
              </span>
              {mrp > price && (
                <span className="text-sm text-zinc-400 line-through">
                  ₹{mrp.toLocaleString("en-IN")}
                </span>
              )}
              <span className="text-[11px] text-zinc-500">Inclusive of taxes</span>
            </div>

            <p className="text-sm text-zinc-600 leading-relaxed whitespace-pre-line">
              {pAny.description ||
                "Handcrafted crochet piece made in small batches by The Velvet Yarn. Slight variations in stitch tension and yarn tone make each piece one of a kind."}
            </p>

            <div className="grid grid-cols-1 gap-2.5 pt-2">
              <div className="rounded-2xl bg-zinc-50 border border-zinc-100 p-3 flex items-start gap-2.5 text-xs">
                <Truck className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-zinc-900">
                    Shiprocket Delivery: {shipping.label}
                  </p>
                  <p className="text-zinc-500">Pan-India dispatch with tracking updates.</p>
                </div>
              </div>

              <div className="rounded-2xl bg-zinc-50 border border-zinc-100 p-3 flex items-start gap-2.5 text-xs">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-zinc-900">
                    7-Day Post-Delivery Refund Policy
                  </p>
                  <p className="text-zinc-500">
                    Eligible within 7 days from the delivered date for unused or damaged items.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-zinc-100">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={isSoldOut}
                onClick={handleAdd}
                className="flex-1 py-3 px-4 rounded-2xl border border-zinc-900 text-zinc-900 hover:bg-zinc-50 font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-40 transition"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={isSaved ? "Remove from saved" : "Save item"}
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center transition ${
                  isSaved
                    ? "bg-rose-50 border-rose-300 text-rose-600"
                    : "border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                }`}
              >
                <Heart className={`w-5 h-5 ${isSaved ? "fill-current" : ""}`} />
              </button>
            </div>

            <button
              type="button"
              disabled={isSoldOut}
              onClick={handleBuyNow}
              className="w-full py-3.5 px-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-40 active:scale-[0.99] transition"
            >
              <Zap className="w-4 h-4" />
              <span>{isSoldOut ? "Sold Out" : `Buy Now · ₹${price.toLocaleString("en-IN")}`}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}