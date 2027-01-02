"use client";
import { useEffect, useState } from "react";
import { Banner } from "@/lib/supabase";

function StorySvg({ theme }: { theme: string }) {
  if (theme === "slow_fashion") {
    return (
      <svg viewBox="0 0 180 180" className="w-36 h-36 sm:w-44 sm:h-44 drop-shadow-sm text-[#4a6b5d]">
        <circle cx="90" cy="90" r="68" fill="rgba(255,255,255,0.72)" />
        <path
          d="M55 62 Q90 42 125 62 L132 126 Q90 138 48 126 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="5.5"
          strokeLinejoin="round"
        />
        <path
          d="M62 82 Q90 96 118 82 M58 102 Q90 116 122 102"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="90" cy="52" r="7" fill="currentColor" />
      </svg>
    );
  }
  if (theme === "gift") {
    return (
      <svg viewBox="0 0 180 180" className="w-36 h-36 sm:w-44 sm:h-44 drop-shadow-sm text-[#6b4c7a]">
        <circle cx="90" cy="90" r="68" fill="rgba(255,255,255,0.72)" />
        <rect
          x="52"
          y="76"
          width="76"
          height="56"
          rx="14"
          fill="none"
          stroke="currentColor"
          strokeWidth="5.5"
        />
        <path
          d="M90 76 V132 M52 100 H128"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M90 76 C64 48 52 72 90 76 C128 72 116 48 90 76 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 180" className="w-36 h-36 sm:w-44 sm:h-44 drop-shadow-sm text-[#9f2b4e]">
      <circle cx="90" cy="90" r="68" fill="rgba(255,255,255,0.72)" />
      <path
        d="M70 108 L90 144 L110 108 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <circle cx="72" cy="80" r="16" fill="none" stroke="currentColor" strokeWidth="5" />
      <circle cx="108" cy="80" r="16" fill="none" stroke="currentColor" strokeWidth="5" />
      <circle cx="90" cy="62" r="17" fill="none" stroke="currentColor" strokeWidth="5" />
      <circle cx="90" cy="62" r="4.5" fill="currentColor" />
      <circle cx="72" cy="80" r="4" fill="currentColor" />
      <circle cx="108" cy="80" r="4" fill="currentColor" />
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
