"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Package, ShieldCheck, Truck } from "lucide-react";
import Header from "@/components/Header";
import { useStore } from "@/context/StoreContext";
import { getShippingWindow } from "@/lib/shipping";

type OrderReceipt = {
  id: string | number;
  txnid: string | null;
  customer_name: string | null;
  total_amount: number;
  payment_method: string | null;
  payment_status: string | null;
  status: string | null;
  items: Array<{ id?: string; title?: string; name?: string; qty?: number; quantity?: number; price?: number }>;
  masked_address: string | null;
  shiprocket_order_id: string | null;
  shiprocket_shipment_id: string | null;
  awb_code: string | null;
  expected_delivery_start: string | null;
  expected_delivery_end: string | null;
  created_at: string | null;
};

function OrdersContent() {
  const { user, openAuthModal, clearCart } = useStore();
  const searchParams = useSearchParams();

  const payment = searchParams.get("payment");
  const success = searchParams.get("success");
  const txnid = searchParams.get("txnid");
  const orderId = searchParams.get("orderId");
  const srOrderIdParam = searchParams.get("srOrderId");

  const [order, setOrder] = useState<OrderReceipt | null>(null);
  const [loadingOrder, setLoadingOrder] = useState(false);
  const [lookupInput, setLookupInput] = useState("");
  const [lookupError, setLookupError] = useState("");

  useEffect(() => {
    if (success === "cod" || payment === "success" || payment === "paid") {
      clearCart();
    }
  }, [success, payment, clearCart]);

  useEffect(() => {
    if (!user) {
      setOrder(null);
      setLoadingOrder(false);
      return;
    }
    if (!orderId && !txnid) return;
    let active = true;
    setLoadingOrder(true);
    const qs = new URLSearchParams();
    if (orderId) qs.set("orderId", orderId);
    if (txnid) qs.set("txnid", txnid);

    fetch(`/api/orders/lookup?${qs.toString()}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active) return;
        setOrder(d?.order ?? null);
      })
      .catch(() => {
        if (active) setOrder(null);
      })
      .finally(() => {
        if (active) setLoadingOrder(false);
      });

    return () => {
      active = false;
    };
  }, [user, orderId, txnid]);

  const absoluteParcelOrderId = order?.shiprocket_order_id || srOrderIdParam || null;
  const shipping = getShippingWindow(order?.created_at || new Date());

  async function handleManualLookup(e: React.FormEvent) {
    e.preventDefault();
    setLookupError("");
    const val = lookupInput.trim();
    if (!val) return;

    setLoadingOrder(true);
    try {
      const paramKey = val.toUpperCase().startsWith("TVY") ? "txnid" : "orderId";
      const res = await fetch(`/api/orders/lookup?${paramKey}=${encodeURIComponent(val)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok || !data?.order) {
        setOrder(null);
        setLookupError("No matching order found. Check your TVY Txn ID or Order ID.");
      } else {
        setOrder(data.order);
      }
    } catch {
      setLookupError("Could not look up order right now.");
    } finally {
      setLoadingOrder(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-3.5 sm:px-4 py-5 atelier-scroll-pad space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#1e1619]">My Orders</h1>
          <p className="text-[11px] text-zinc-500">
            Shiprocket fulfillment · 7–9 days est. delivery
          </p>
        </div>
        <Link
          href="/"
          className="text-xs font-semibold px-3.5 py-2 rounded-full bg-white border border-[#e3cdc6] text-[#1e1619] hover:bg-[#f5ece8] transition shrink-0"
        >
          Back to Home
        </Link>
      </div>

      {user && (success === "cod" || payment === "success" || payment === "paid") && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-2xl p-4 flex items-start gap-2.5 text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold text-sm">
              {absoluteParcelOrderId
                ? `Shiprocket Parcel ID · ${absoluteParcelOrderId}`
                : "Order Recorded"}
              {txnid ? ` · Ref ${txnid}` : ""}
            </p>
            <p className="text-emerald-800">
              Confirmation &amp; invoice dispatched from <strong>support@thevelvetyarn.com</strong> to{" "}
              <strong>{user.email || order?.customer_name || "your email"}</strong>.
            </p>
          </div>
        </div>
      )}

      {user && payment && payment !== "success" && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-3 text-xs">
          Payment status: <strong>{payment}</strong>
          {txnid ? ` (${txnid})` : ""}. Need help?{" "}
          <a href="mailto:support@thevelvetyarn.com" className="underline">
            support@thevelvetyarn.com
          </a>
        </div>
      )}

      {!user ? (
        <div className="silk-card rounded-3xl p-6 text-center space-y-3">
          <p className="font-serif text-lg font-semibold text-[#1e1619]">
            Sign in to verify dispatch details
          </p>
          <button
            type="button"
            onClick={() => openAuthModal("Sign in to view your dispatch status")}
            className="px-5 py-2.5 rounded-2xl velvet-btn-primary text-sm font-semibold"
          >
            Sign in with Google
          </button>
        </div>
      ) : loadingOrder ? (
        <div className="silk-card rounded-3xl p-6 text-center text-xs text-[#5c4f54]">
          Fetching your Shiprocket parcel details…
        </div>
      ) : order || ((payment === "success" || payment === "paid" || success === "cod") && (orderId || txnid || srOrderIdParam)) ? (
        <section className="atelier-rise silk-card rounded-3xl p-4 sm:p-5 text-sm space-y-3.5">
          <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#f0e3de]">
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#7a686e] font-semibold">
                Absolute Parcel Order ID (Shiprocket)
              </p>
              <p className="text-lg font-bold text-[#1e1619] flex items-center gap-1.5 mt-0.5">
                <Package className="w-4 h-4 text-[#9f2b4e]" strokeWidth={1.7} />
                <span>{absoluteParcelOrderId || "Pending pickup sync"}</span>
              </p>
              <p className="text-[11px] text-[#7a686e] mt-0.5">
                Store Ref: #{order?.id ?? orderId ?? "Pending"}
                {(order?.txnid || txnid) ? ` · Txn: ${order?.txnid || txnid}` : ""}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full border bg-emerald-50 text-emerald-800 border-emerald-200">
                {order?.payment_method === "COD" || success === "cod"
                  ? "COD Confirmed"
                  : order?.payment_status || "Paid"}
              </span>
              <p className="text-base font-bold text-[#1e1619] mt-1">
                ₹{Number(order?.total_amount || 0).toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs bg-[#fdf5f7] rounded-2xl p-3 border border-[#f0e3de]">
            <div className="flex items-start gap-2">
              <Truck className="w-4 h-4 text-[#9f2b4e] shrink-0 mt-0.5" />
              <div>
                <p className="text-[#7a686e]">Estimated Delivery Window</p>
                <p className="font-semibold text-[#1e1619]">{shipping.label}</p>
              </div>
            </div>
            <div>
              <p className="text-[#7a686e]">Payment &amp; Shipment</p>
              <p className="font-semibold text-[#1e1619]">
                {order?.payment_method || (success === "cod" ? "COD" : "PayU")} ·{" "}
                {order?.payment_status || "Confirmed"}
              </p>
              <p className="text-[11px] text-[#5c4f54]">
                {order?.awb_code
                  ? `AWB: ${order.awb_code}`
                  : order?.shiprocket_shipment_id
                    ? `Shipment ID: ${order.shiprocket_shipment_id}`
                    : "AWB assigned at pickup"}
              </p>
            </div>
          </div>

          {(order?.items?.length ?? 0) > 0 && (
            <div className="divide-y divide-[#f0e3de] text-xs">
              {order!.items.map((item, idx) => {
                const qty = Number(item.qty ?? item.quantity ?? 1) || 1;
                const price = Number(item.price ?? 0) || 0;
                return (
                  <div
                    key={`${item.id || item.title || "item"}-${idx}`}
                    className="py-1.5 flex justify-between gap-2"
                  >
                    <span className="text-[#1e1619] font-medium">
                      {item.title || item.name || "Crochet Item"} × {qty}
                    </span>
                    <span className="font-semibold text-[#1e1619]">
                      ₹{(price * qty).toLocaleString("en-IN")}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {order?.masked_address && (
            <p className="text-[11px] text-[#5c4f54]">
              Delivery Address:{" "}
              <span className="font-medium text-[#1e1619]">{order.masked_address}</span>
            </p>
          )}

          <div className="rounded-2xl bg-[#f7ece8] px-3 py-2.5 flex items-center gap-2 text-[11px] text-[#4a3940]">
            <ShieldCheck className="w-4 h-4 text-[#9f2b4e] shrink-0" />
            <span>
              Refunds are eligible within <strong>7 days from the delivered date</strong> for
              unused items or verified transit damage.
            </span>
          </div>

          <div className="pt-1 flex flex-wrap gap-2.5">
            <Link
              href="/"
              className="velvet-btn-primary px-5 py-2.5 rounded-2xl text-xs font-semibold"
            >
              Back to Home
            </Link>
            <Link
              href="/terms#refund-policy"
              className="px-4 py-2.5 rounded-2xl bg-white border border-[#e3cdc6] text-[#1e1619] text-xs font-semibold"
            >
              7-Day Refund Policy
            </Link>
          </div>
        </section>
      ) : !user ? (
        <div className="silk-card rounded-3xl p-6 text-center space-y-3">
          <p className="font-serif text-lg font-semibold text-[#1e1619]">
            Sign in to verify dispatch details
          </p>
          <button
            type="button"
            onClick={() => openAuthModal("Sign in to view your dispatch status")}
            className="px-5 py-2.5 rounded-2xl velvet-btn-primary text-sm font-semibold"
          >
            Sign in with Google
          </button>
        </div>
      ) : (
        <div className="silk-card rounded-3xl p-6 text-center space-y-3.5 text-sm text-[#5c4f54]">
          <div className="flex justify-center gap-4 text-[#9f2b4e]">
            <Truck className="w-5 h-5" strokeWidth={1.65} />
            <ShieldCheck className="w-5 h-5" strokeWidth={1.65} />
          </div>
          <p className="font-serif text-xl font-semibold text-[#1e1619]">
            Order history is disabled
          </p>
          <p className="text-xs leading-relaxed max-w-md mx-auto">
            Parcel Order IDs and AWB tracking numbers are generated in Shiprocket at pickup and
            printed directly on your shipping label. Enter your <strong>TVY...</strong> transaction
            ID or Order ID below to view a receipt.
          </p>
          <form
            onSubmit={handleManualLookup}
            className="flex items-center justify-center gap-2 max-w-sm mx-auto pt-1 relative z-10"
          >
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="TVY... or Order ID"
              className="flex-1 border border-[#e3cdc6] bg-white rounded-xl px-3 py-2 text-xs text-[#1e1619] outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#2b1820] text-white text-xs font-semibold shrink-0 cursor-pointer"
            >
              Find
            </button>
          </form>
          {lookupError && <p className="text-xs text-[#9f2b4e]">{lookupError}</p>}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1 relative z-10">
            <Link
              href="/"
              className="velvet-btn-primary px-5 py-2.5 rounded-2xl text-xs font-semibold"
            >
              Back to Home
            </Link>
            <Link
              href="/terms#refund-policy"
              className="px-4 py-2.5 rounded-2xl bg-white border border-[#e3cdc6] text-[#1e1619] text-xs font-semibold"
            >
              7-Day Refund Policy
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <main className="min-h-screen velvet-atelier-bg text-[#1e1619] relative z-0">
      <Header showBack backHref="/" />
      <Suspense fallback={<div className="max-w-2xl mx-auto px-3 py-5 text-sm">Loading...</div>}>
        <OrdersContent />
      </Suspense>
    </main>
  );
}