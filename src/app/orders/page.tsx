"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";
import { useStore } from "@/context/StoreContext";
import { formatOrderId, getShippingWindow } from "@/lib/shipping";

function OrdersContent() {
  const { user, openAuthModal } = useStore();
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<any[]>([]);

  const payment = searchParams.get("payment");
  const success = searchParams.get("success");
  const txnid = searchParams.get("txnid");

  useEffect(() => {
    if (!user) return;
    supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => setOrders(data ?? []));
  }, [user]);

  return (
    <div className="max-w-2xl mx-auto px-3 py-5 space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <h1 className="text-xl font-serif font-bold">Orders</h1>
        <span className="text-[11px] text-zinc-500">Shiprocket · 7–9 days est.</span>
      </div>

      {(success === "cod" || payment === "success") && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl p-3 text-xs">
          <strong>Order confirmed.</strong> {txnid ? `ID: ${txnid} · ` : ""}
          Invoice email sent from <strong>support@thevelvetyarn.com</strong> to{" "}
          <strong>{user?.email}</strong>.
        </div>
      )}

      {payment && payment !== "success" && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-3 text-xs">
          Payment status: <strong>{payment}</strong>
          {txnid ? ` (${txnid})` : ""}. Need help?{" "}
          <a href="mailto:support@thevelvetyarn.com" className="underline">
            support@thevelvetyarn.com
          </a>
        </div>
      )}

      {!user ? (
        <button
          onClick={() => openAuthModal("Sign in to view your orders")}
          className="px-5 py-2.5 rounded-full bg-zinc-900 text-white text-sm font-semibold"
        >
          Sign in with Google
        </button>
      ) : orders.length === 0 ? (
        <p className="bg-white rounded-2xl p-8 text-center text-sm text-zinc-500">
          No orders yet.
        </p>
      ) : (
        orders.map((o) => {
          const shipping = getShippingWindow(o.created_at);
          const orderCode = o.txnid || formatOrderId(o.id);

          return (
            <div key={o.id} className="bg-white rounded-2xl p-4 text-sm space-y-1.5">
              <div className="flex justify-between font-semibold">
                <span>{orderCode}</span>
                <span>₹{o.total_amount}</span>
              </div>
              <p className="text-xs text-zinc-500">
                {o.payment_method} · {o.payment_status}
              </p>
              <p className="text-xs text-zinc-700">
                Expected delivery (Shiprocket): <strong>{shipping.label}</strong>
              </p>
              {o.address && (
                <p className="text-[11px] text-zinc-500">Address: {o.address}</p>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <main>
      <Header />
      <Suspense fallback={<div className="max-w-2xl mx-auto px-3 py-5 text-sm">Loading...</div>}>
        <OrdersContent />
      </Suspense>
    </main>
  );
}