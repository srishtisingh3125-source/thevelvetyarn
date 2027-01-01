"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import { useStore } from "@/context/StoreContext";
import { supabase } from "@/lib/supabase";
import { formatOrderId, getShippingWindow } from "@/lib/shipping";

function CheckoutForm() {
  const { user, cart, clearCart, openAuthModal } = useStore();
  const searchParams = useSearchParams();
  const buyNowParam = searchParams.get("buyNow");
  const activeItems =
    buyNowParam && cart.length > 0 ? [cart[cart.length - 1]] : cart;
  const checkoutTotal = activeItems.reduce(
    (sum, item) => sum + Number(item.product.price || 0) * Number(item.qty || 1),
    0
  );
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pincode, setPincode] = useState("");
  const [address, setAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [mode, setMode] = useState<"PAYU" | "COD">("PAYU");
  const [busy, setBusy] = useState(false);

  const previewWindow = getShippingWindow(new Date());

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return openAuthModal("Please sign in with Gmail to place your order");
    if (!activeItems.length) return alert("Your cart is empty");
    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length < 10) return alert("Please enter a valid 10-digit mobile number");
    if (!/^\d{6}$/.test(pincode.trim())) return alert("Please enter a valid 6-digit PIN code");
    setBusy(true);

    try {
      const now = new Date();
      const shipping = getShippingWindow(now);
      const txnid = "TVY" + now.getTime();
      const items = activeItems.map((i) => ({
        id: i.product.id,
        title: i.product.title,
        price: i.product.price,
        qty: i.qty,
      }));

      const { data: insertedOrder, error } = await supabase
        .from("orders")
        .insert({
          txnid,
          payu_txnid: txnid,
          user_id: user.id,
          user_email: user.email,
          customer_email: user.email,
          customer_name: name.trim(),
          phone: phone.trim(),
          address: `${address.trim()}${landmark.trim() ? `, Near ${landmark.trim()}` : ""} - ${pincode.trim()}`,
          items,
          total_amount: checkoutTotal,
          payment_method: mode,
          payment_status: mode === "COD" ? "COD_CONFIRMED" : "PENDING",
          expected_delivery_start: shipping.startIso,
          expected_delivery_end: shipping.endIso,
        })
        .select("*")
        .single();

      if (error) {
        setBusy(false);
        return alert(error.message);
      }

      const orderId = insertedOrder?.id ?? txnid;

      if (mode === "COD") {
        const fullAddress = `${address.trim()}${landmark.trim() ? `, Near ${landmark.trim()}` : ""}`;
        let srOrderId = "";

        try {
          const srRes = await fetch("/api/shiprocket/order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              txnid,
              customerName: name.trim(),
              email: user.email,
              phone: phone.trim(),
              address: fullAddress,
              pincode: pincode.trim(),
              paymentMethod: "COD",
              totalAmount: checkoutTotal,
              items,
            }),
          });
          const srData = await srRes.json();
          if (srRes.ok && srData?.shiprocket_order_id) {
            srOrderId = String(srData.shiprocket_order_id);
            const { error: srUpdateErr } = await supabase
              .from("orders")
              .update({
                shiprocket_order_id: srOrderId,
                shiprocket_shipment_id: srData.shipment_id ? String(srData.shipment_id) : null,
              })
              .eq("id", orderId);
            if (srUpdateErr) {
              console.error("Failed to save COD Shiprocket IDs:", srUpdateErr.message);
            }
          } else {
            console.error("Shiprocket COD response error:", srData);
          }
        } catch (srErr) {
          console.error("Shiprocket order creation failed:", srErr);
        }

        fetch("/api/orders/confirm-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId,
            shiprocketOrderId: srOrderId || undefined,
            email: user.email,
            customerName: name.trim(),
            paymentMethod: "Cash on Delivery (COD)",
            totalAmount: checkoutTotal,
            shippingAddress: `${fullAddress} - ${pincode.trim()}`,
            items,
          }),
        }).catch((err) => console.error("COD confirmation email trigger failed:", err));

        clearCart();
        const srParam = srOrderId ? `&srOrderId=${encodeURIComponent(srOrderId)}` : "";
        router.push(
          `/orders?success=cod&orderId=${encodeURIComponent(String(orderId))}&txnid=${encodeURIComponent(txnid)}${srParam}`
        );
        return;
      }

      const res = await fetch("/api/payu/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
       body: JSON.stringify({
          txnid,
          amount: checkoutTotal,
          firstname: name.trim(),
          email: user.email,
          phone: phone.trim(),
          productinfo: "TheVelvetYarnOrder",
          udf1: String(orderId),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.actionUrl || !data?.params) {
        setBusy(false);
        return alert(data?.error || "Could not initialize PayU checkout. Please try again.");
      }
      const form = document.createElement("form");
      form.method = "POST";
      form.action = data.actionUrl;
      Object.entries(data.params).forEach(([k, v]) => {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = k;
        input.value = String(v);
        form.appendChild(input);
      });
      document.body.appendChild(form);
      form.submit();
    } catch (err: any) {
      setBusy(false);
      alert(err?.message ?? "Failed to place order");
    }
  };

 return (
    <main className="min-h-screen velvet-atelier-bg text-[#1e1619] atelier-scroll-pad">
      <Header showBack backHref="/cart" />
      <form onSubmit={placeOrder} className="max-w-xl mx-auto px-3.5 sm:px-4 py-5 space-y-4">
        <div className="flex items-baseline justify-between">
          <h1 className="text-2xl font-serif font-bold text-[#1e1619]">Checkout</h1>
          <span className="text-xs font-semibold text-[#4a3940]">
            {activeItems.length} {activeItems.length === 1 ? "item" : "items"} · ₹{checkoutTotal.toLocaleString("en-IN")}
          </span>
        </div>

        <div className="silk-card rounded-3xl p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-zinc-900">Delivery Details</p>
            <span className="text-[11px] text-zinc-400">* Required fields</span>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Full Name <span className="text-rose-600">*</span>
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Srishti Singh"
              className="w-full border border-zinc-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100 rounded-xl px-3.5 py-2.5 text-sm outline-none transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Phone Number <span className="text-rose-600">*</span>
              </label>
              <input
                required
                type="tel"
                inputMode="numeric"
                maxLength={15}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full border border-zinc-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100 rounded-xl px-3.5 py-2.5 text-sm outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Pincode <span className="text-rose-600">*</span>
              </label>
              <input
                required
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="6-digit PIN"
                className="w-full border border-zinc-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100 rounded-xl px-3.5 py-2.5 text-sm outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              House / Flat, Street &amp; Locality <span className="text-rose-600">*</span>
            </label>
            <textarea
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House/Flat no., building, street, city, state"
              rows={3}
              className="w-full border border-zinc-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100 rounded-xl px-3.5 py-2.5 text-sm outline-none transition"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-600 mb-1">
              Landmark / Delivery Note <span className="text-zinc-400">(optional)</span>
            </label>
            <input
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="Near park, gate code, gift note..."
              className="w-full border border-zinc-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100 rounded-xl px-3.5 py-2.5 text-sm outline-none transition"
            />
          </div>
        </div>

        <div className="silk-card rounded-3xl p-4 sm:p-5 space-y-2">
          <div className="flex items-center justify-between text-sm font-semibold text-[#1e1619]">
            <span>Order Summary</span>
            <span>₹{checkoutTotal.toLocaleString("en-IN")}</span>
          </div>
          <div className="divide-y divide-[#f0e3de] text-xs">
            {activeItems.map((i) => (
              <div key={i.product.id} className="py-1.5 flex items-center justify-between gap-2">
                <span className="text-[#4a3940] truncate">
                  {i.product.title} × {i.qty}
                </span>
                <span className="font-semibold text-[#1e1619] shrink-0">
                  ₹{(Number(i.product.price || 0) * Number(i.qty || 1)).toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="silk-card rounded-3xl p-4 space-y-1.5 text-xs text-[#5c4f54]">
          <p className="text-sm font-semibold text-[#1e1619]">Estimated Shipping (Shiprocket)</p>
          <p>
            Expected delivery: <strong className="text-[#1e1619]">{previewWindow.label}</strong> from order date.
          </p>
          <p>
            Order reference format: <strong className="text-[#1e1619]">{formatOrderId("PREVIEW")}</strong> · Invoice &amp;
            confirmation sent to <strong className="text-[#1e1619]">{user?.email || "your registered Gmail"}</strong>.
          </p>
          <p className="text-[11px] text-[#6e5860]">
            Refund Policy: Eligible within{" "}
            <Link className="font-semibold text-[#9f2b4e] underline underline-offset-2" href="/terms#refund-policy">
              7 days from the delivered date
            </Link>
            .
          </p>
        </div>

        <div className="silk-card rounded-3xl p-4 space-y-2.5">
          <p className="text-sm font-semibold text-[#1e1619]">Payment Method</p>
          <label
            className={`flex items-center gap-3 p-3 rounded-2xl border text-sm cursor-pointer transition ${
              mode === "PAYU"
                ? "border-[#4b1d2e] bg-[#fdf5f7] font-semibold text-[#1e1619]"
                : "border-[#ead8d2] bg-white text-[#4a3940]"
            }`}
          >
            <input
              type="radio"
              checked={mode === "PAYU"}
              onChange={() => setMode("PAYU")}
              className="accent-[#4b1d2e]"
            />
            <span>Pay Online (UPI / Cards / NetBanking via PayU)</span>
          </label>
          <label
            className={`flex items-center gap-3 p-3 rounded-2xl border text-sm cursor-pointer transition ${
              mode === "COD"
                ? "border-[#4b1d2e] bg-[#fdf5f7] font-semibold text-[#1e1619]"
                : "border-[#ead8d2] bg-white text-[#4a3940]"
            }`}
          >
            <input
              type="radio"
              checked={mode === "COD"}
              onChange={() => setMode("COD")}
              className="accent-[#4b1d2e]"
            />
            <span>Cash on Delivery (COD)</span>
          </label>
        </div>

        <button
          disabled={busy}
          className="w-full py-4 rounded-2xl velvet-btn-primary font-semibold text-sm tracking-wide disabled:opacity-50 transition"
        >
          {busy
            ? "Processing..."
            : mode === "COD"
              ? `Confirm COD Order · ₹${checkoutTotal.toLocaleString("en-IN")}`
              : `Pay ₹${checkoutTotal.toLocaleString("en-IN")} via PayU`}
        </button>
      </form>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen velvet-atelier-bg text-[#1e1619] atelier-scroll-pad">
          <Header showBack backHref="/cart" />
          <div className="max-w-xl mx-auto px-4 py-8 text-sm text-[#5c4f54]">Loading checkout…</div>
        </main>
      }
    >
      <CheckoutForm />
    </Suspense>
  );
}