"use client";
import { Sparkles, Flower2, Shirt, Lamp, Gift } from "lucide-react";
import { CATEGORIES } from "@/lib/supabase";

const ICONS: Record<string, React.ReactNode> = {
  "For You": <Sparkles className="w-5 h-5 text-[#c88a2e]" strokeWidth={1.9} />,
  "For Her": <Flower2 className="w-5 h-5 text-[#9f2b4e]" strokeWidth={1.9} />,
  "For Him": <Shirt className="w-5 h-5 text-[#3b5b7a]" strokeWidth={1.9} />,
  "Aesthetic Decors": <Lamp className="w-5 h-5 text-[#4a6b5d]" strokeWidth={1.9} />,
  "Aesthetic Gifts": <Gift className="w-5 h-5 text-[#6b4c7a]" strokeWidth={1.9} />,
};

const SHORT_LABELS: Record<string, string> = {
  "For You": "For You",
  "For Her": "For Her",
  "For Him": "For Him",
  "Aesthetic Decors": "Decors",
  "Aesthetic Gifts": "Gifts",
};

export default function CategoryBar({
  active,
  onSelect,
}: {
  active: string;
  onSelect: (cat: string) => void;
}) {
  return (
    <div className="bg-white border-b border-[#f0e3de]">
      <div className="max-w-5xl mx-auto grid grid-cols-5">
        {CATEGORIES.map((cat) => {
          const isActive = active === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelect(cat)}
              className={`flex flex-col items-center justify-center py-2.5 px-1 text-[11px] font-medium transition-colors border-b-2 ${
                isActive
                  ? "border-[#9f2b4e] text-[#9f2b4e] font-semibold"
                  : "border-transparent text-[#5c4f54] hover:text-[#1e1619]"
              }`}
            >
              <span className="mb-1">{ICONS[cat]}</span>
              <span className="truncate max-w-full">{SHORT_LABELS[cat] ?? cat}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}