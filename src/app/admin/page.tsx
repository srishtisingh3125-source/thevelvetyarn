"use client";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { Banner, CATEGORIES, Product, supabase } from "@/lib/supabase";
import { useStore } from "@/context/StoreContext";
import { Trash2, Plus, LogOut } from "lucide-react";

export default function AdminPage() {
  const { user, isAdmin, openAuthModal, signOut } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Bouquets");
  const [price, setPrice] = useState("");
  const [origPrice, setOrigPrice] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const [bTitle, setBTitle] = useState("");
  const [bSub, setBSub] = useState("");
  const [bCat, setBCat] = useState("Bouquets");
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
    if (!file || !title || !price) return alert("Please add title, price and image.");
    setBusy(true);
    try {
      const image_url = await uploadImage(file);
      const { error } = await supabase.from("products").insert({
        title: title.trim(),
        category,
        price: Number(price),
        original_price: origPrice ? Number(origPrice) : null,
        image_url,
        is_sold_out: false,
      });
      if (error) throw error;
      setTitle("");
      setPrice("");
      setOrigPrice("");
      setFile(null);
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
        <form onSubmit={addProduct} className="bg-white rounded-2xl p-4 shadow-xs space-y-3">
          <h2 className="font-semibold text-sm flex items-center gap-1.5">
            <Plus className="w-4 h-4" /> Add New Product
          </h2>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Product Name (e.g. Rose Crochet Bouquet)"
            className="w-full border rounded-xl px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-3 gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="border rounded-xl px-2 py-2 text-sm"
            >
              {CATEGORIES.filter((c) => c !== "For You" && c !== "Sale").map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Price ₹"
              className="border rounded-xl px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={origPrice}
              onChange={(e) => setOrigPrice(e.target.value)}
              placeholder="MRP ₹ (optional)"
              className="border rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="text-xs"
          />
          <button
            disabled={busy}
            className="w-full py-2.5 rounded-xl bg-zinc-900 text-white text-sm font-semibold disabled:opacity-50"
          >
            {busy ? "Uploading..." : "Publish Live Product"}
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
                <div className="flex items-center gap-2 mt-1">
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