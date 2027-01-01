"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ShieldCheck, Truck } from "lucide-react";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";
import { useStore } from "@/context/StoreContext";
import { formatOrderId, getShippingWindow } from "@/lib/shipping";

function OrdersContent() {
  const { user, openAuthModal, clearCart } = useStore();
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<any[]>([]);

  const payment = searchParams.get("payment");
  const success = searchParams.get("success");
  const txnid = searchParams.get("txnid");

  useEffect(() => {
    if (success === "cod" || payment === "success" || payment === "paid") {
      clearCart();
    }
  }, [success, payment, clearCart]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => setOrders(data ?? []));
  }, [user]);

  return (
    <div className="max-w-2xl mx-auto px-3.5 sm:px-4 py-5 atelier-scroll-pad space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-serif font-bold text-zinc-900">My Orders</h1>
          <p className="text-[11px] text-zinc-500">
            Shiprocket fulfillment · 7–9 days est. delivery
          </p>
        </div>
        <Link
          href="/terms#refund-policy"
          className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 transition shrink-0"
        >
          7-Day Refund Policy
        </Link>
      </div>

      {(success === "cod" || payment === "success" || payment === "paid") && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-2xl p-4 flex items-start gap-2.5 text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold text-sm">
              Order Confirmed {txnid ? `· ${txnid}` : ""}
            </p>
            <p className="text-emerald-800">
              Confirmation &amp; invoice dispatched from <strong>support@thevelvetyarn.com</strong> to{" "}
              <strong>{user?.email}</strong>.
            </p>
          </div>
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
          const orderCode = formatOrderId(o.id);
          const items = Array.isArray(o.items) ? o.items : [];
          const paymentMethod = String(o.payment_method || "PayU").toUpperCase();
          const paymentState = String(o.payment_status || "").toLowerCase();
          const rawStatus = String(o.status || "").toLowerCase();
          const isCod = paymentMethod.includes("COD");
          const isPaymentPending =
            !isCod &&
            (paymentState.includes("pend") ||
              paymentState.includes("init") ||
              rawStatus.includes("pend"));

          const statusMeta = rawStatus.includes("deliver")
            ? {
                label: "Delivered · Shiprocket",
                cls: "bg-emerald-50 text-emerald-800 border-emerald-200",
              }
            : rawStatus.includes("ship") || rawStatus.includes("transit")
              ? {
                  label: "In Transit · Shiprocket",
                  cls: "bg-sky-50 text-sky-900 border-sky-200",
                }
              : rawStatus.includes("fail") || paymentState.includes("fail")
                ? {
                    label: "Payment Failed",
                    cls: "bg-rose-50 text-[#9f2b4e] border-rose-200",
                  }
                : isPaymentPending
                  ? {
                      label: "Awaiting Payment Confirmation",
                      cls: "bg-amber-50 text-amber-900 border-amber-200",
                    }
                  : {
                      label: "Confirmed · Preparing Dispatch",
                      cls: "bg-emerald-50 text-emerald-800 border-emerald-200",
                    };

          const rawAddr = String(o.address || o.shipping_address || "").trim();
          const maskedAddr =
            rawAddr.length > 14
              ? `${rawAddr.slice(0, 6)}••••${rawAddr.slice(-8)}`
              : rawAddr;

          return (
            <section
              key={o.id}
              className="atelier-rise silk-card rounded-3xl p-4 sm:p-5 text-sm space-y-3.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-[#f0e3de]">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#7a686e] font-semibold">
                    Shiprocket Order Record
                  </p>
                  <p className="font-bold text-[#1e1619]">{orderCode}</p>
                  {o.txnid && (
                    <p className="text-[11px] text-[#7a686e]">Ref / Txn: {o.txnid}</p>
                  )}
                </div>
                <div className="text-right">
                  <span
                    className={`inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full border ${statusMeta.cls}`}
                  >
                    {statusMeta.label}
                  </span>
                  <p className="text-base font-bold text-[#1e1619] mt-1">
                    ₹{Number(o.total_amount || 0).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs bg-rose-50/40 rounded-xl p-3">
                <div className="flex items-start gap-2">
                  <Truck className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-zinc-400">Expected Delivery Window</p>
                    <p className="font-semibold text-zinc-900">{shipping.label}</p>
                  </div>
                </div>
                <div>
                  <p className="text-zinc-400">Payment &amp; Courier</p>
                  <p className="font-semibold text-zinc-900">
                    {o.payment_method || "PayU"} · {o.payment_status || "Confirmed"}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {o.awb_code ? `AWB: ${o.awb_code}` : "Shiprocket AWB assigned at pickup"}
                  </p>
                </div>
              </div>

              {items.length > 0 && (
                <div className="divide-y divide-zinc-100 text-xs">
                  {items.map((item: any, idx: number) => (
                    <div key={`${item.id || item.title}-${idx}`} className="py-1.5 flex justify-between gap-2">
                      <span className="text-zinc-800 font-medium">
                        {item.title} × {item.qty || item.quantity || 1}
                      </span>
                      <span className="font-semibold text-zinc-900">
                        ₹{Number((item.price || 0) * (item.qty || item.quantity || 1)).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {maskedAddr && (
                <p className="text-[11px] text-[#5c4f54]">
                  Delivery Address: <span className="font-medium text-[#1e1619]">{maskedAddr}</span>
                </p>
              )}

              <div className="rounded-xl bg-zinc-50 px-3 py-2 flex items-center gap-2 text-[11px] text-zinc-600">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Refunds are eligible within <strong>7 days from the delivered date</strong> for
                  unused items or verified transit damage.
                </span>
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <main>
      <Header showBack backHref="/" />
      <Suspense fallback={<div className="max-w-2xl mx-auto px-3 py-5 text-sm">Loading...</div>}>
        <OrdersContent />
      </Suspense>
    </main>
  );
}