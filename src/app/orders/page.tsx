"use client";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";
import { useStore } from "@/context/StoreContext";

export default function OrdersPage() {
  const { user, openAuthModal } = useStore();
  const [orders, setOrders] = useState<any[]>([]);
  useEffect(() => {
    if (!user) return;
    supabase.from("orders").select("*").order("created_at", { ascending: false }).then(({ data }) => setOrders(data ?? []));
  }, [user]);

  return (
    <main>
      <Header />
      <div className="max-w-2xl mx-auto px-3 py-5 space-y-3">
        <h1 className="text-xl font-serif font-bold">Orders</h1>
        {!user ? (
          <button onClick={() => openAuthModal("Sign in to view your orders")} className="px-5 py-2.5 rounded-full bg-zinc-900 text-white text-sm font-semibold">Sign in with Google</button>
        ) : orders.length === 0 ? (
          <p className="bg-white rounded-2xl p-8 text-center text-sm text-zinc-500">No orders yet.</p>
        ) : (
          orders.map((o) => (
            <div key={o.id} className="bg-white rounded-2xl p-4 text-sm space-y-1">
              <div className="flex justify-between font-semibold">
                <span>{o.txnid}</span>
                <span>₹{o.total_amount}</span>
              </div>
              <p className="text-xs text-zinc-500">{o.payment_method} · {o.payment_status}</p>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
