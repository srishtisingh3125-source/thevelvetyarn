import { createClient } from "@supabase/supabase-js";

export const ADMIN_EMAIL = "srishtisingh3125@gmail.com";
export const SUPPORT_EMAIL = "support@thevelvetyarn.com";

export const CATEGORIES = [
  "For You",
  "Sale",
  "Bouquets",
  "Tops",
  "Keychains",
  "Bags",
  "Plushies",
  "Custom",
] as const;

export type Product = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  price: number;
  original_price: number | null;
  image_url: string;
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
