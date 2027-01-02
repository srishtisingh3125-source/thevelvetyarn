import { createClient } from "@supabase/supabase-js";

export const ADMIN_EMAIL = "srishtisingh3125@gmail.com";
export const SUPPORT_EMAIL = "support@thevelvetyarn.com";

export const SOCIAL_LINKS = {
  instagram: "https://www.instagram.com/thevelvetyarn?dmpr=MXJ3dTd5azd2bHB0aw==",
  youtube: "https://www.youtube.com/@thevelvetyarnn",
} as const;

export const CATEGORIES = [
  "For You",
  "For Her",
  "For Him",
  "Aesthetic Decors",
  "Aesthetic Gifts",
] as const;

export const SUBCATEGORIES: Record<string, readonly string[]> = {
  "For Her": [
    "Flowers",
    "Soft Toys",
    "Tops & Wearables",
    "Crochet Bags",
    "Hair Accessories",
    "Shrugs & Scarves",
  ],
  "For Him": ["Mufflers & Scarves", "Beanies & Caps", "Keychains & Charms", "Desk & Car Accents"],
  "Aesthetic Decors": ["Wall Hangings", "Cushion Covers", "Coasters & Runners", "Vase & Plant Holders"],
  "Aesthetic Gifts": ["Crochet Bouquets", "Plushies", "Gift Hampers", "Custom Orders"],
};

export type Product = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  subcategory?: string | null;
  price: number;
  original_price: number | null;
  image_url: string;
  images?: string[] | null;
  rating?: number | null;
  rating_count?: number | null;
  is_sold_out: boolean;
  is_featured: boolean;
  created_at: string;
};

export type Banner = {
  id: string;
  title: string;
  subtitle: string;
  cta_text: string;
  cta_category: string;
  bg_gradient: string;
  svg_theme: string;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
};

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
