"use client";
import { useEffect, useState } from "react";
import { Banner } from "@/lib/supabase";

function StorySvg({ theme }: { theme: string }) {
  if (theme === "slow_fashion") {
    return (
      <svg viewBox="0 0 180 180" className="w-36 h-36 sm:w-44 sm:h-44 drop-shadow-sm">
        <circle cx="90" cy="90" r="68" fill="rgba(255,255,255,0.65)" />
        <path d="M55 60 Q90 40 125 60 L132 128 Q90 140 48 128 Z" fill="#fb7185" opacity="0.9" />
        <path d="M62 80 Q90 95 118 80 M58 100 Q90 115 122 100" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
        <circle cx="90" cy="52" r="9" fill="#fde68a" />
      </svg>
    );
  }
  if (theme === "gift") {
    return (
      <svg viewBox="0 0 180 180" className="w-36 h-36 sm:w-44 sm:h-44 drop-shadow-sm">
        <circle cx="90" cy="90" r="68" fill="rgba(255,255,255,0.65)" />
        <rect x="52" y="75" width="76" height="58" rx="14" fill="#c084fc" />
        <rect x="82" y="75" width="16" height="58" fill="#fef08a" />
        <path d="M90 75 C65 48 52 72 90 75 C128 72 115 48 90 75 Z" fill="#f472b6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 180" className="w-36 h-36 sm:w-44 sm:h-44 drop-shadow-sm">
      <circle cx="90" cy="90" r="68" fill="rgba(255,255,255,0.7)" />
      <path d="M70 110 L90 145 L110 110 Z" fill="#fed7aa" />
      <circle cx="72" cy="80" r="18" fill="#fb7185" />
      <circle cx="106" cy="78" r="17" fill="#f472b6" />
      <circle cx="90" cy="64" r="19" fill="#fda4af" />
      <circle cx="90" cy="64" r="7" fill="#fef08a" />
      <circle cx="72" cy="80" r="6" fill="#fef08a" />
      <circle cx="106" cy="78" r="6" fill="#fef08a" />
    </svg>
  );
}

export default function StoryCarousel({
  banners,
  onSelectCategory,
}: {
  banners: Banner[];
  onSelectCategory: (cat: string) => void;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % banners.length), 4500);
    return () => clearInterval(t);
  }, [banners.length]);

  if (!banners.length) return null;
  const active = banners[index] || banners[0];
  const gradient = active.bg_gradient || "from-rose-100 via-pink-50 to-amber-50";

  return (
    <section className="max-w-5xl mx-auto px-3 pt-3">
      <div
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${gradient} px-5 py-6 sm:px-8 sm:py-9 flex items-center justify-between gap-3 border border-white shadow-sm min-h-[190px] transition-all`}
      >
        <div className="max-w-[58%] z-10">
          <span className="inline-block text-[10px] font-bold uppercase tracking-widest bg-white/80 text-rose-600 px-2.5 py-1 rounded-full mb-2">
            Handmade in India
          </span>
          <h2 className="text-xl sm:text-3xl font-serif font-bold text-zinc-900 leading-tight">
            {active.title}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-700 mt-1.5 leading-relaxed">
            {active.subtitle}
          </p>
          <button
            onClick={() => onSelectCategory(active.cta_category)}
            className="mt-4 bg-white text-zinc-900 hover:bg-zinc-900 hover:text-white transition text-[11px] font-bold tracking-wide px-4 py-2 rounded-full shadow-sm"
          >
            {active.cta_text || `Explore ${active.cta_category}`}
          </button>
        </div>

        <div className="shrink-0">
          {active.image_url ? (
            <img src={active.image_url} alt={active.title} className="w-32 h-32 sm:w-44 sm:h-44 object-cover rounded-2xl shadow-md" />
          ) : (
            <StorySvg theme={active.svg_theme} />
          )}
        </div>
      </div>

      <div className="flex items-center justify-center gap-1.5 mt-3">
        {banners.map((b, i) => (
          <button
            key={b.id}
            onClick={() => setIndex(i)}
            aria-label={`Slide ${i + 1}`}
            className={`h-1.5 rounded-full transition-all ${
              i === index ? "w-6 bg-rose-500" : "w-1.5 bg-zinc-300"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
