"use client";
import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ShieldCheck, Truck } from "lucide-react";
import Header from "@/components/Header";
import { useStore } from "@/context/StoreContext";

function OrdersContent() {
  const { user, openAuthModal, clearCart } = useStore();
  const searchParams = useSearchParams();

  const payment = searchParams.get("payment");
  const success = searchParams.get("success");
  const txnid = searchParams.get("txnid");
  const srOrderId = searchParams.get("srOrderId");

  useEffect(() => {
    if (success === "cod" || payment === "success" || payment === "paid") {
      clearCart();
    }
  }, [success, payment, clearCart]);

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

      {(success === "cod" || payment === "success" || payment === "paid") && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-2xl p-4 flex items-start gap-2.5 text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold text-sm">
              {srOrderId ? `Shiprocket Parcel ID · ${srOrderId}` : "Order Recorded"}
              {txnid ? ` · Ref ${txnid}` : ""}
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
            printed directly on your shipping label.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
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
    <main className="min-h-screen velvet-atelier-bg text-[#1e1619]">
      <Header showBack backHref="/" />
      <Suspense fallback={<div className="max-w-2xl mx-auto px-3 py-5 text-sm">Loading...</div>}>
        <OrdersContent />
      </Suspense>
    </main>
  );
}