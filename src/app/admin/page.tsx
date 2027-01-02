"use client";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { Banner, CATEGORIES, Product, SUBCATEGORIES, supabase } from "@/lib/supabase";
import { useStore } from "@/context/StoreContext";
import { Trash2, Plus, LogOut } from "lucide-react";

export default function AdminPage() {
  const { user, isAdmin, openAuthModal, signOut } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("For Her");
  const [subcategory, setSubcategory] = useState<string>(SUBCATEGORIES["For Her"]?.[0] ?? "");
  const [price, setPrice] = useState("");
  const [origPrice, setOrigPrice] = useState("");
  const [rating, setRating] = useState("4.8");
  const [ratingCount, setRatingCount] = useState("24");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);

  const previewDiscount =
    Number(origPrice) > Number(price) && Number(price) > 0
      ? Math.round(((Number(origPrice) - Number(price)) / Number(origPrice)) * 100)
      : 0;

  const [bTitle, setBTitle] = useState("");
  const [bSub, setBSub] = useState("");
  const [bCat, setBCat] = useState("For Her");
  const [bFile, setBFile] = useState<File | null>(null);

  const load = async () => {
    const [p, b] = await Promise.all([
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase.from("banners").select("*").order("sort_order", { ascending: true }),
    ]);
    if (p.error) console.error("Admin products load error:", p.error);
    if (b.error) console.error("Admin banners load error:", b.error);
    setProducts(p.data ?? []);
    setBanners(b.data ?? []);
  };

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin]);

  if (!user) {
    return (
      <main>
        <Header />
        <div className="max-w-md mx-auto p-6 mt-10 bg-white rounded-3xl text-center">
          <h1 className="text-xl font-serif font-bold">Admin Access</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Sign in with srishtisingh3125@gmail.com to manage your store.
          </p>
          <button
            onClick={() => openAuthModal("Admin Gmail sign-in required")}
            className="mt-4 px-5 py-2.5 rounded-full bg-zinc-900 text-white text-sm font-semibold"
          >
            Sign in with Google
          </button>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main>
        <Header />
        <div className="max-w-md mx-auto p-6 mt-10 bg-white rounded-3xl text-center">
          <h1 className="text-xl font-serif font-bold text-rose-600">Access Restricted</h1>
          <p className="text-sm text-zinc-500 mt-2">
            Logged in as {user.email}. Only the store owner can open Admin.
          </p>
        </div>
      </main>
    );
  }

  const uploadImage = async (f: File) => {
    const cleanName = f.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${Date.now()}-${cleanName}`;
    const { error } = await supabase.storage.from("store-media").upload(path, f);
    if (error) throw error;
    return supabase.storage.from("store-media").getPublicUrl(path).data.publicUrl;
  };

  const addProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (files.length === 0 || !title || !price) {
      return alert("Please add title, price and at least one photo.");
    }
    setBusy(true);
    try {
      const uploadedUrls = await Promise.all(files.map((f) => uploadImage(f)));
      const { error } = await supabase.from("products").insert({
        title: title.trim(),
        description: description.trim() || null,
        category,
        subcategory: subcategory || null,
        price: Number(price),
        original_price: origPrice ? Number(origPrice) : null,
        rating: rating ? Number(rating) : 4.8,
        rating_count: ratingCount ? Number(ratingCount) : 24,
        image_url: uploadedUrls[0],
        images: uploadedUrls,
        is_sold_out: false,
      });
      if (error) throw error;
      setTitle("");
      setDescription("");
      setPrice("");
      setOrigPrice("");
      setRating("4.8");
      setRatingCount("24");
      setFiles([]);
      await load();
      alert("Product published!");
    } catch (err: any) {
      alert(err?.message ?? "Failed to publish product");
    } finally {
      setBusy(false);
    }
  };

  const addBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bTitle || !bSub) return;
    setBusy(true);
    try {
      const image_url = bFile ? await uploadImage(bFile) : null;
      const { error } = await supabase.from("banners").insert({
        title: bTitle.trim(),
        subtitle: bSub.trim(),
        cta_text: `Shop ${bCat}`,
        cta_category: bCat,
        bg_gradient: "from-rose-100 via-pink-50 to-amber-50",
        svg_theme: "bouquet",
        image_url,
        sort_order: banners.length + 1,
        is_active: true,
      });
      if (error) throw error;
      setBTitle("");
      setBSub("");
      setBFile(null);
      await load();
      alert("Banner added!");
    } catch (err: any) {
      alert(err?.message ?? "Failed to add banner");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main>
      <Header />
      <div className="max-w-4xl mx-auto px-3 py-5 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-serif font-bold">Velvet Yarn Admin</h1>
            <p className="text-xs text-zinc-500">{user.email}</p>
          </div>
          <button
            onClick={signOut}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-full bg-zinc-100"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>

        {/* Add Product */}
        <form onSubmit={addProduct} className="silk-card rounded-3xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#f0e3de] pb-2.5">
            <h2 className="font-serif font-semibold text-base text-[#1e1619] flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-[#9f2b4e]" /> Publish New Product
            </h2>
            {previewDiscount > 0 && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#fde8ef] text-[#9f2b4e]">
                {previewDiscount}% OFF
              </span>
            )}
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5c4950] mb-1">
                Product Title <span className="text-[#9f2b4e]">*</span>
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Rose Crochet Bouquet"
                className="w-full border border-[#e7d8d3] focus:border-[#9f2b4e] rounded-xl px-3.5 py-2.5 text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5c4950] mb-1">
                Short Description / Details
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Hand-crocheted cotton yarn, 12-inch stem, gift-ready wrap"
                className="w-full border border-[#e7d8d3] focus:border-[#9f2b4e] rounded-xl px-3.5 py-2 text-sm outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5c4950] mb-1">
                  Category <span className="text-[#9f2b4e]">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => {
                    const nextCat = e.target.value;
                    setCategory(nextCat);
                    setSubcategory(SUBCATEGORIES[nextCat]?.[0] ?? "");
                  }}
                  className="w-full border border-[#e7d8d3] focus:border-[#9f2b4e] rounded-xl px-3 py-2.5 text-sm bg-white outline-none"
                >
                  {CATEGORIES.filter((c) => c !== "For You").map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5c4950] mb-1">
                  Subcategory <span className="text-[#9f2b4e]">*</span>
                </label>
                <select
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  className="w-full border border-[#e7d8d3] focus:border-[#9f2b4e] rounded-xl px-3 py-2.5 text-sm bg-white outline-none"
                >
                  {(SUBCATEGORIES[category] ?? []).map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5c4950] mb-1">
                  Selling Price (₹) <span className="text-[#9f2b4e]">*</span>
                </label>
                <input
                  required
                  type="number"
                  min="1"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 499"
                  className="w-full border border-[#e7d8d3] focus:border-[#9f2b4e] rounded-xl px-3 py-2.5 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5c4950] mb-1">
                  MRP (₹) <span className="text-[#8d767e] normal-case">(for % OFF)</span>
                </label>
                <input
                  type="number"
                  min="1"
                  value={origPrice}
                  onChange={(e) => setOrigPrice(e.target.value)}
                  placeholder="e.g. 899"
                  className="w-full border border-[#e7d8d3] focus:border-[#9f2b4e] rounded-xl px-3 py-2.5 text-sm outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5c4950] mb-1">
                  Rating (1–5)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  placeholder="4.8"
                  className="w-full border border-[#e7d8d3] focus:border-[#9f2b4e] rounded-xl px-3 py-2.5 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5c4950] mb-1">
                  Ratings Count
                </label>
                <input
                  type="number"
                  min="0"
                  value={ratingCount}
                  onChange={(e) => setRatingCount(e.target.value)}
                  placeholder="24"
                  className="w-full border border-[#e7d8d3] focus:border-[#9f2b4e] rounded-xl px-3 py-2.5 text-sm outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5c4950] mb-1">
                Product Photos — select 1 or more (Portrait 3:4 recommended){" "}
                <span className="text-[#9f2b4e]">*</span>
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  const picked = Array.from(e.target.files ?? []);
                  if (picked.length > 0) {
                    setFiles((prev) => [...prev, ...picked]);
                  }
                  e.target.value = "";
                }}
                className="w-full text-xs border border-dashed border-[#d9c4bd] rounded-xl p-3 bg-[#faf5f2]"
              />

              {files.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {files.map((f, idx) => (
                    <div
                      key={`${f.name}-${idx}`}
                      className="flex items-center gap-1.5 bg-[#faf5f2] border border-[#e7d8d3] rounded-full pl-2.5 pr-1.5 py-1 text-[11px] text-[#1e1619]"
                    >
                      {idx === 0 && (
                        <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#fde8ef] text-[#9f2b4e]">
                          Cover
                        </span>
                      )}
                      <span className="max-w-[120px] truncate">{f.name}</span>
                      <button
                        type="button"
                        onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                        className="w-4 h-4 rounded-full bg-[#ead8d2] hover:bg-[#9f2b4e] hover:text-white flex items-center justify-center text-[10px] leading-none transition"
                        aria-label={`Remove ${f.name}`}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            disabled={busy}
            className="w-full py-3 rounded-full velvet-btn-primary text-sm font-semibold disabled:opacity-50"
          >
            {busy ? "Publishing..." : "Publish Live Product"}
          </button>
        </form>

        {/* Manage Products */}
        <div className="bg-white rounded-2xl p-4 shadow-xs space-y-3">
          <h2 className="font-semibold text-sm">Live Products ({products.length})</h2>
          {products.map((p) => (
            <div key={p.id} className="flex items-center gap-3 border-b pb-3 last:border-b-0">
              <img src={p.image_url} alt={p.title} className="w-12 h-12 rounded-xl object-cover" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{p.title}</p>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <input
                    type="number"
                    defaultValue={p.price}
                    onBlur={async (e) => {
                      const { error } = await supabase
                        .from("products")
                        .update({ price: Number(e.target.value) })
                        .eq("id", p.id);
                      if (error) return alert(error.message);
                      await load();
                    }}
                    className="w-20 border rounded-lg px-2 py-0.5 text-xs"
                  />
                  <button
                    onClick={async () => {
                      const { error } = await supabase
                        .from("products")
                        .update({ is_sold_out: !p.is_sold_out })
                        .eq("id", p.id);
                      if (error) return alert(error.message);
                      await load();
                    }}
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                      p.is_sold_out
                        ? "bg-rose-100 text-rose-700"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {p.is_sold_out ? "SOLD OUT" : "IN STOCK"}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                  <select
                    value={p.category}
                    onChange={async (e) => {
                      const nextCat = e.target.value;
                      const nextSub = SUBCATEGORIES[nextCat]?.[0] ?? null;
                      const { error } = await supabase
                        .from("products")
                        .update({ category: nextCat, subcategory: nextSub })
                        .eq("id", p.id);
                      if (error) return alert(error.message);
                      await load();
                    }}
                    className="border border-[#e7d8d3] rounded-lg px-2 py-0.5 text-[11px] bg-white max-w-[130px]"
                  >
                    {!CATEGORIES.some((c) => c === p.category && c !== "For You") && (
                      <option value={p.category}>{p.category} (old)</option>
                    )}
                    {CATEGORIES.filter((c) => c !== "For You").map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  {(SUBCATEGORIES[p.category] ?? []).length > 0 && (
                    <select
                      value={p.subcategory ?? ""}
                      onChange={async (e) => {
                        const { error } = await supabase
                          .from("products")
                          .update({ subcategory: e.target.value || null })
                          .eq("id", p.id);
                        if (error) return alert(error.message);
                        await load();
                      }}
                      className="border border-[#e7d8d3] rounded-lg px-2 py-0.5 text-[11px] bg-white max-w-[150px]"
                    >
                      <option value="">No subcategory</option>
                      {(SUBCATEGORIES[p.category] ?? []).map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
              <button
                onClick={async () => {
                  if (!confirm("Delete this product?")) return;
                  const { error } = await supabase.from("products").delete().eq("id", p.id);
                  if (error) return alert(error.message);
                  await load();
                }}
                className="p-2 text-rose-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Manage Banners */}
        <form onSubmit={addBanner} className="bg-white rounded-2xl p-4 shadow-xs space-y-3">
          <h2 className="font-semibold text-sm">Add Storytelling Banner</h2>
          <input
            value={bTitle}
            onChange={(e) => setBTitle(e.target.value)}
            placeholder="Headline"
            className="w-full border rounded-xl px-3 py-2 text-sm"
          />
          <input
            value={bSub}
            onChange={(e) => setBSub(e.target.value)}
            placeholder="Subtitle"
            className="w-full border rounded-xl px-3 py-2 text-sm"
          />
          <div className="flex gap-2 items-center">
            <select
              value={bCat}
              onChange={(e) => setBCat(e.target.value)}
              className="border rounded-xl px-3 py-2 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setBFile(e.target.files?.[0] ?? null)}
              className="text-xs"
            />
          </div>
          <button
            disabled={busy}
            className="w-full py-2.5 rounded-xl bg-rose-600 text-white text-sm font-semibold disabled:opacity-50"
          >
            Add Banner
          </button>
          <div className="pt-2 space-y-2">
            {banners.map((b) => (
              <div key={b.id} className="flex justify-between items-center text-xs border-t pt-2">
                <span>
                  <strong>{b.title}</strong> — {b.cta_category}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    const { error } = await supabase.from("banners").delete().eq("id", b.id);
                    if (error) return alert(error.message);
                    await load();
                  }}
                  className="text-rose-500"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </form>
      </div>
    </main>
  );
}