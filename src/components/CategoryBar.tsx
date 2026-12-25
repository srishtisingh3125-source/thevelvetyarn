"use client";
import { Sparkles, Tag, Flower2, Shirt, KeyRound, ShoppingBag, Heart, Wand2 } from "lucide-react";
import { CATEGORIES } from "@/lib/supabase";

const ICONS: Record<string, React.ReactNode> = {
  "For You": <Sparkles className="w-5 h-5" />,
  Sale: <Tag className="w-5 h-5" />,
  Bouquets: <Flower2 className="w-5 h-5" />,
  Tops: <Shirt className="w-5 h-5" />,
  Keychains: <KeyRound className="w-5 h-5" />,
  Bags: <ShoppingBag className="w-5 h-5" />,
  Plushies: <Heart className="w-5 h-5" />,
  Custom: <Wand2 className="w-5 h-5" />,
};

export default function CategoryBar({
  active,
  onSelect,
}: {
  active: string;
  onSelect: (cat: string) => void;
}) {
  return (
    <div className="bg-white border-b border-zinc-100 overflow-x-auto no-scrollbar">
      <div className="max-w-5xl mx-auto flex">
        {CATEGORIES.map((cat) => {
          const isActive = active === cat;
          return (
            <button
              key={cat}
              onClick={() => onSelect(cat)}
              className={`flex flex-col items-center justify-center min-w-[76px] py-2.5 px-2 text-[11px] font-medium transition-colors border-b-2 shrink-0 ${
                isActive
                  ? "border-rose-500 text-rose-600 font-semibold"
                  : "border-transparent text-zinc-500 hover:text-zinc-900"
              }`}
            >
              <span className="mb-1">{ICONS[cat]}</span>
              <span>{cat}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
