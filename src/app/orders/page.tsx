"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Package, ShieldCheck, Truck } from "lucide-react";
import Header from "@/components/Header";
import { useStore } from "@/context/StoreContext";
import { getShippingWindow } from "@/lib/shipping";
import { supabase } from "@/lib/supabase";

type OrderReceipt = {
  id: string | number;
  txnid: string | null;
  customer_name: string | null;
  total_amount: number;
  payment_method: string | null;
  payment_status: string | null;
  status: string | null;
  items: Array<{
    id?: string;
    title?: string;
    name?: string;
    qty?: number;
    quantity?: number;
    price?: number;
  }>;
  masked_address: string | null;
  shiprocket_order_id: string | null;
  shiprocket_shipment_id: string | null;
  awb_code: string | null;
  expected_delivery_start: string | null;
  expected_delivery_end: string | null;
  created_at: string | null;
};

async function getAuthHeaders(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function formatOrderDate(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getPaymentBadge(order: OrderReceipt): { label: string; cls: string } {
  const method = (order.payment_method || "").toUpperCase();
  const payStatus = (order.payment_status || "").toUpperCase();

  if (method === "COD" || payStatus.includes("COD")) {
    return {
      label: "COD Confirmed",
      cls: "bg-emerald-50 text-emerald-800 border-emerald-200",
    };
  }
  if (payStatus === "PAID" || payStatus === "SUCCESS") {
    return {
      label: "Paid",
      cls: "bg-emerald-50 text-emerald-800 border-emerald-200",
    };
  }
  if (payStatus === "FAILED" || payStatus === "FAILURE") {
    return {
      label: "Payment Failed",
      cls: "bg-rose-50 text-rose-800 border-rose-200",
    };
  }
  if (payStatus === "PENDING" || !payStatus) {
    return {
      label: "Payment Pending",
      cls: "bg-amber-50 text-amber-800 border-amber-200",
    };
  }
  return {
    label: order.payment_status || "Recorded",
    cls: "bg-[#f7ece8] text-[#4b1d2e] border-[#e3cdc6]",
  };
}

function OrderCard({
  order,
  fallbackSrOrderId,
  highlighted = false,
}: {
  order: OrderReceipt;
  fallbackSrOrderId?: string | null;
  highlighted?: boolean;
}) {
  const parcelOrderId = order.shiprocket_order_id || fallbackSrOrderId || null;
  const shipping = getShippingWindow(order.created_at || new Date());
  const badge = getPaymentBadge(order);
  const placedLabel = formatOrderDate(order.created_at);

  return (
    <section
      className={`atelier-rise silk-card rounded-3xl p-4 sm:p-5 text-sm space-y-3.5 ${
        highlighted ? "ring-2 ring-[#9f2b4e]/25" : ""
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#f0e3de]">
        <div>
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#7a686e] font-semibold">
            Parcel Order ID
          </p>
          <p className="text-lg font-bold text-[#1e1619] flex items-center gap-1.5 mt-0.5">
            <Package className="w-4 h-4 text-[#9f2b4e]" strokeWidth={1.7} />
            <span>{parcelOrderId || "Pending pickup sync"}</span>
          </p>
          <p className="text-[11px] text-[#7a686e] mt-0.5">
            Store Ref: #{order.id}
            {order.txnid ? ` · Txn: ${order.txnid}` : ""}
            {placedLabel ? ` · ${placedLabel}` : ""}
          </p>
        </div>
        <div className="text-right">
          <span
            className={`inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full border ${badge.cls}`}
          >
            {badge.label}
          </span>
          <p className="text-base font-bold text-[#1e1619] mt-1">
            ₹{Number(order.total_amount || 0).toLocaleString("en-IN")}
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
            {order.payment_method || "Order"} · {badge.label}
          </p>
          <p className="text-[11px] text-[#5c4f54]">
            {order.awb_code
              ? `AWB: ${order.awb_code}`
              : order.shiprocket_shipment_id
                ? `Shipment ID: ${order.shiprocket_shipment_id}`
                : "AWB assigned at pickup"}
          </p>
        </div>
      </div>

      {(order.items?.length ?? 0) > 0 && (
        <div className="divide-y divide-[#f0e3de] text-xs">
          {order.items.map((item, idx) => {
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

      {order.masked_address && (
        <p className="text-[11px] text-[#5c4f54]">
          Delivery Address:{" "}
          <span className="font-medium text-[#1e1619]">{order.masked_address}</span>
        </p>
      )}
    </section>
  );
}

function OrdersContent() {
  const { user, openAuthModal, clearCart } = useStore();
  const searchParams = useSearchParams();

  const payment = searchParams.get("payment");
  const success = searchParams.get("success");
  const txnid = searchParams.get("txnid");
  const orderId = searchParams.get("orderId");
  const srOrderIdParam = searchParams.get("srOrderId");
  const userId = user?.id ?? null;

  const [orders, setOrders] = useState<OrderReceipt[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<OrderReceipt | null>(null);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [lookupInput, setLookupInput] = useState("");
  const [lookupError, setLookupError] = useState("");
  const [manualFilterActive, setManualFilterActive] = useState(false);

  useEffect(() => {
    if (success === "cod" || payment === "success" || payment === "paid") {
      clearCart();
    }
  }, [success, payment, clearCart]);

  useEffect(() => {
    if (!userId) {
      setOrders([]);
      setSelectedOrder(null);
      setLoadError("");
      setLoadingOrders(false);
      return;
    }

    let active = true;
    setLoadingOrders(true);
    setLoadError("");
    setManualFilterActive(false);

    (async () => {
      try {
        const headers = await getAuthHeaders();
        if (!headers.Authorization) {
          if (active) setLoadingOrders(false);
          return;
        }

        const listPromise = fetch("/api/orders/lookup", {
          headers,
          cache: "no-store",
        }).then(async (r) => ({ ok: r.ok, data: await r.json().catch(() => null) }));

        const focusPromise =
          orderId || txnid
            ? (() => {
                const qs = new URLSearchParams();
                if (orderId) qs.set("orderId", orderId);
                if (txnid) qs.set("txnid", txnid);
                return fetch(`/api/orders/lookup?${qs.toString()}`, {
                  headers,
                  cache: "no-store",
                }).then(async (r) => ({ ok: r.ok, data: await r.json().catch(() => null) }));
              })()
            : Promise.resolve(null);

        const [listRes, focusRes] = await Promise.all([listPromise, focusPromise]);
        if (!active) return;

        if (listRes.ok && Array.isArray(listRes.data?.orders)) {
          setOrders(listRes.data.orders as OrderReceipt[]);
        } else {
          setOrders([]);
          setLoadError(listRes.data?.error || "Could not load your orders right now.");
        }

        if (focusRes?.ok && focusRes.data?.order) {
          setSelectedOrder(focusRes.data.order as OrderReceipt);
        } else {
          setSelectedOrder(null);
        }
      } catch {
        if (active) setLoadError("Could not load your orders right now.");
      } finally {
        if (active) setLoadingOrders(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [userId, orderId, txnid]);

  async function handleManualLookup(e: React.FormEvent) {
    e.preventDefault();
    setLookupError("");
    const val = lookupInput.trim();
    if (!val) {
      setManualFilterActive(false);
      setSelectedOrder(null);
      return;
    }

    setLoadingOrders(true);
    try {
      const headers = await getAuthHeaders();
      const paramKey = val.toUpperCase().startsWith("TVY") ? "txnid" : "orderId";
      const res = await fetch(`/api/orders/lookup?${paramKey}=${encodeURIComponent(val)}`, {
        headers,
        cache: "no-store",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.order) {
        setLookupError("No matching order found on your account.");
      } else {
        setSelectedOrder(data.order as OrderReceipt);
        setManualFilterActive(true);
      }
    } catch {
      setLookupError("Could not look up order right now.");
    } finally {
      setLoadingOrders(false);
    }
  }

  const displayedOrders = manualFilterActive && selectedOrder
    ? [selectedOrder]
    : selectedOrder
      ? [selectedOrder, ...orders.filter((o) => String(o.id) !== String(selectedOrder.id))]
      : orders;

  const isSuccessRedirect = success === "cod" || payment === "success" || payment === "paid";
  const bannerOrderId = selectedOrder?.shiprocket_order_id || srOrderIdParam || null;

  return (
    <div className="max-w-2xl mx-auto px-3.5 sm:px-4 py-5 atelier-scroll-pad space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#1e1619]">My Orders</h1>
          <p className="text-[11px] text-zinc-500">
            Tracked express fulfillment · 7–9 days est. delivery
          </p>
        </div>
        <Link
          href="/"
          className="text-xs font-semibold px-3.5 py-2 rounded-full bg-white border border-[#e3cdc6] text-[#1e1619] hover:bg-[#f5ece8] transition shrink-0"
        >
          Back to Home
        </Link>
      </div>

      {user && isSuccessRedirect && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-2xl p-4 flex items-start gap-2.5 text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold text-sm">
              {bannerOrderId ? `Tracking Order ID · ${bannerOrderId}` : "Order Recorded"}
              {txnid ? ` · Ref ${txnid}` : ""}
            </p>
            <p className="text-emerald-800">
              Confirmation &amp; invoice dispatched from <strong>support@thevelvetyarn.com</strong> to{" "}
              <strong>{user.email || selectedOrder?.customer_name || "your email"}</strong>.
            </p>
          </div>
        </div>
      )}

      {user && payment && payment !== "success" && payment !== "paid" && (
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
            Sign in to view your orders
          </p>
          <button
            type="button"
            onClick={() => openAuthModal("Sign in to view your order history")}
            className="px-5 py-2.5 rounded-2xl velvet-btn-primary text-sm font-semibold"
          >
            Sign in with Google
          </button>
        </div>
      ) : (
        <>
          <form onSubmit={handleManualLookup} className="flex items-center gap-2">
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Find by TVY... or Order ID"
              className="flex-1 border border-[#e3cdc6] bg-white rounded-full px-4 py-2 text-xs text-[#1e1619] outline-none focus:border-[#9f2b4e]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-full bg-[#2b1820] text-white text-xs font-semibold shrink-0 cursor-pointer"
            >
              Find
            </button>
            {manualFilterActive && (
              <button
                type="button"
                onClick={() => {
                  setLookupInput("");
                  setLookupError("");
                  setManualFilterActive(false);
                  setSelectedOrder(null);
                }}
                className="px-3.5 py-2 rounded-full bg-white border border-[#e3cdc6] text-[#1e1619] text-xs font-semibold shrink-0"
              >
                All
              </button>
            )}
          </form>

          {lookupError && <p className="text-xs text-[#9f2b4e] pl-2">{lookupError}</p>}

          {loadingOrders ? (
            <div className="silk-card rounded-3xl p-6 text-center text-xs text-[#5c4f54]">
              Fetching your orders…
            </div>
          ) : loadError && displayedOrders.length === 0 ? (
            <div className="silk-card rounded-3xl p-6 text-center text-xs text-[#9f2b4e] space-y-2">
              <p>{loadError}</p>
            </div>
          ) : displayedOrders.length === 0 ? (
            <div className="silk-card rounded-3xl p-6 text-center space-y-3 text-sm text-[#5c4f54]">
              <Package className="w-6 h-6 text-[#9f2b4e] mx-auto" strokeWidth={1.65} />
              <p className="font-serif text-xl font-semibold text-[#1e1619]">No orders yet</p>
              <p className="text-xs leading-relaxed max-w-sm mx-auto">
                Orders placed with <strong>{user.email}</strong> will appear here automatically.
              </p>
              <Link
                href="/"
                className="inline-block velvet-btn-primary px-5 py-2.5 rounded-2xl text-xs font-semibold"
              >
                Explore the Atelier
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {displayedOrders.map((o) => (
                <OrderCard
                  key={String(o.id)}
                  order={o}
                  highlighted={Boolean(selectedOrder && String(o.id) === String(selectedOrder.id))}
                  fallbackSrOrderId={
                    selectedOrder && String(o.id) === String(selectedOrder.id)
                      ? srOrderIdParam
                      : null
                  }
                />
              ))}

              <div className="rounded-2xl bg-[#f7ece8] px-3.5 py-2.5 flex items-center gap-2 text-[11px] text-[#4a3940]">
                <ShieldCheck className="w-4 h-4 text-[#9f2b4e] shrink-0" />
                <span>
                  Refunds are eligible within <strong>7 days from the delivered date</strong> for
                  unused items or verified transit damage.
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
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
        </>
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