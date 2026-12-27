"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import { useStore } from "@/context/StoreContext";
import { supabase } from "@/lib/supabase";
import { formatOrderId, getShippingWindow } from "@/lib/shipping";

export default function CheckoutPage() {
  const { user, cart, cartTotal, clearCart, openAuthModal } = useStore();
  const buyNowParam =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("buyNow")
      : null;
  const activeItems =
    buyNowParam && cart.length > 0 ? [cart[cart.length - 1]] : cart;
  const checkoutTotal = activeItems.reduce(
    (sum, item) => sum + Number(item.product.price || 0) * Number(item.qty || 1),
    0
  );
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [mode, setMode] = useState<"PAYU" | "COD">("PAYU");
  const [busy, setBusy] = useState(false);

  const previewWindow = getShippingWindow(new Date());

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return openAuthModal("Please sign in with Gmail to place your order");
    if (!activeItems.length) return alert("Your cart is empty");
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
          address: address.trim(),
          items,
          total_amount: cartTotal,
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
        fetch("/api/orders/confirm-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId,
            email: user.email,
            customerName: name.trim(),
            paymentMethod: "Cash on Delivery (COD)",
            totalAmount: cartTotal,
            shippingAddress: address.trim(),
            items,
          }),
        }).catch((err) => console.error("COD confirmation email trigger failed:", err));

        clearCart();
        router.push(
          `/orders?success=cod&orderId=${encodeURIComponent(String(orderId))}&txnid=${encodeURIComponent(txnid)}`
        );
        return;
      }

      const res = await fetch("/api/payu/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          txnid,
          amount: cartTotal,
          firstname: name.trim(),
          email: user.email,
          phone: phone.trim(),
          productinfo: "TheVelvetYarnOrder",
          udf1: String(orderId),
        }),
      });
      const data = await res.json();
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
    <main>
      <Header />
      <form onSubmit={placeOrder} className="max-w-xl mx-auto px-3 py-5 space-y-4">
        <h1 className="text-xl font-serif font-bold">Checkout</h1>

        <div className="bg-white rounded-2xl p-4 space-y-3">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name"
            className="w-full border rounded-xl px-3 py-2.5 text-sm"
          />
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone Number"
            className="w-full border rounded-xl px-3 py-2.5 text-sm"
          />
          <textarea
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Full Delivery Address & Pincode"
            rows={3}
            className="w-full border rounded-xl px-3 py-2.5 text-sm"
          />
        </div>

        <div className="bg-white rounded-2xl p-4 space-y-1.5 text-xs text-zinc-600">
          <p className="text-sm font-semibold text-zinc-900">Estimated Shipping (Shiprocket)</p>
          <p>
            Expected delivery: <strong>{previewWindow.label}</strong> from order date.
          </p>
          <p>
            Order reference format: <strong>{formatOrderId("PREVIEW")}</strong> · Invoice &
            confirmation sent to <strong>{user?.email || "your registered Gmail"}</strong>.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 space-y-2">
          <p className="text-sm font-semibold">Payment Method</p>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              checked={mode === "PAYU"}
              onChange={() => setMode("PAYU")}
            />{" "}
            Pay Online (UPI / Cards / NetBanking via PayU)
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              checked={mode === "COD"}
              onChange={() => setMode("COD")}
            />{" "}
            Cash on Delivery (COD)
          </label>
        </div>

        <button
          disabled={busy}
          className="w-full py-3.5 rounded-2xl bg-zinc-900 text-white font-semibold text-sm disabled:opacity-50"
        >
          {busy
            ? "Processing..."
            : mode === "COD"
              ? `Confirm COD Order · ₹${checkoutTotal}`
              : `Pay ₹${checkoutTotal} via PayU`}
        </button>
      </form>
    </main>
  );
}