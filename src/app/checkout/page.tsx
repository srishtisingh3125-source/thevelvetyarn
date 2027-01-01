"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import { useStore } from "@/context/StoreContext";
import { supabase } from "@/lib/supabase";
import { formatOrderId, getShippingWindow } from "@/lib/shipping";

const PILL_INPUT =
  "w-full rounded-full border border-[#e7d8d3] bg-white/85 px-4 py-2.5 text-sm text-[#1e1619] placeholder:text-[#a18d93] shadow-[0_1px_2px_rgba(30,22,25,0.03)] outline-none transition-all duration-200 focus:border-[#7a2e45] focus:bg-white focus:ring-4 focus:ring-[#9f2b4e]/10";

const FIELD_LABEL =
  "block text-[11px] font-medium uppercase tracking-[0.12em] text-[#5c4950] mb-1.5 pl-3";

function CheckoutForm() {
  const { user, cart, clearCart, openAuthModal } = useStore();
  const searchParams = useSearchParams();
  const buyNowParam = searchParams.get("buyNow");
  const [buyNowItems, setBuyNowItems] = useState<typeof cart>([]);

  useEffect(() => {
    if (!buyNowParam) return;
    try {
      const saved = sessionStorage.getItem("tvy_buy_now");
      if (saved) setBuyNowItems(JSON.parse(saved));
    } catch {}
  }, [buyNowParam]);

  const activeItems = buyNowParam ? buyNowItems : cart;
  const checkoutTotal = activeItems.reduce(
    (sum, item) => sum + Number(item.product.price || 0) * Number(item.qty || 1),
    0
  );
  const router = useRouter();
  const [name, setName] = useState("");
  const [phoneDigits, setPhoneDigits] = useState<string[]>(Array(10).fill(""));
  const phoneRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [flatNo, setFlatNo] = useState("");
  const [street, setStreet] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");
  const [landmark, setLandmark] = useState("");
  const [mode, setMode] = useState<"PAYU" | "COD">("PAYU");
  const [busy, setBusy] = useState(false);

  const previewWindow = getShippingWindow(new Date());
  const phone = phoneDigits.join("");

  const handlePhoneChange = (index: number, raw: string) => {
    const digits = raw.replace(/\D/g, "");
    if (!digits) {
      setPhoneDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }
    setPhoneDigits((prev) => {
      const next = [...prev];
      for (let i = 0; i < digits.length && index + i < 10; i++) {
        next[index + i] = digits[i];
      }
      return next;
    });
    phoneRefs.current[Math.min(index + digits.length, 9)]?.focus();
  };

  const handlePhoneKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (phoneDigits[index]) {
        e.preventDefault();
        setPhoneDigits((prev) => {
          const next = [...prev];
          next[index] = "";
          return next;
        });
      } else if (index > 0) {
        e.preventDefault();
        setPhoneDigits((prev) => {
          const next = [...prev];
          next[index - 1] = "";
          return next;
        });
        phoneRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      phoneRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 9) {
      e.preventDefault();
      phoneRefs.current[index + 1]?.focus();
    }
  };

  const handlePhonePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(-10);
    if (!pasted) return;
    const next = Array(10).fill("");
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setPhoneDigits(next);
    phoneRefs.current[Math.min(pasted.length, 9)]?.focus();
  };

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return openAuthModal("Please sign in with Gmail to place your order");
    if (!activeItems.length) return alert("Your cart is empty");
    if (!Number.isFinite(checkoutTotal) || checkoutTotal <= 0) {
      return alert("Invalid order total");
    }
    if (phone.length !== 10) {
      const firstEmpty = phoneDigits.findIndex((d) => !d);
      phoneRefs.current[firstEmpty === -1 ? 0 : firstEmpty]?.focus();
      return alert("Please enter a valid 10-digit mobile number");
    }
    if (!flatNo.trim() || !street.trim() || !area.trim() || !city.trim() || !stateName.trim()) {
      return alert("Please complete all required address fields");
    }
    if (!/^\d{6}$/.test(pincode.trim())) return alert("Please enter a valid 6-digit PIN code");

    const address = [
      flatNo.trim(),
      street.trim(),
      area.trim(),
      city.trim(),
      stateName.trim(),
    ].join(", ");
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
              orderId,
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
            if (srData.db_error) {
              console.error("Shiprocket DB persistence warning:", srData.db_error);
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

        if (buyNowParam) {
          try {
            sessionStorage.removeItem("tvy_buy_now");
          } catch {}
        } else {
          clearCart();
        }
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

        <div className="silk-card rounded-[28px] p-4 sm:p-6 space-y-4">
          <div className="flex items-baseline justify-between border-b border-[#f0e3de] pb-2.5">
            <p className="font-serif text-base font-semibold tracking-wide text-[#1e1619]">
              Delivery Details
            </p>
            <span className="text-[10px] uppercase tracking-[0.14em] text-[#8d767e]">
              * Mandatory
            </span>
          </div>

          <div>
            <label className={FIELD_LABEL}>
              Full Name <span className="text-[#9f2b4e]">*</span>
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Srishti Singh"
              className={PILL_INPUT}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5 px-3">
              <label className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#5c4950]">
                Mobile Number <span className="text-[#9f2b4e]">*</span>
              </label>
              <span className="text-[10px] font-medium tracking-wider text-[#8d767e]">
                +91 · {phone.length}/10
              </span>
            </div>
            <div className="grid grid-cols-10 gap-1 sm:gap-1.5">
              {phoneDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    phoneRefs.current[idx] = el;
                  }}
                  type="tel"
                  inputMode="numeric"
                  autoComplete={idx === 0 ? "tel-national" : "off"}
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handlePhoneChange(idx, e.target.value)}
                  onKeyDown={(e) => handlePhoneKeyDown(idx, e)}
                  onPaste={handlePhonePaste}
                  aria-label={`Mobile digit ${idx + 1}`}
                  className={`aspect-square w-full rounded-full border text-center font-serif text-sm sm:text-base font-semibold outline-none transition-all duration-200 ${
                    digit
                      ? "border-[#7a2e45] bg-[#fdf5f7] text-[#1e1619] shadow-[0_2px_6px_rgba(122,46,69,0.12)]"
                      : "border-[#e7d8d3] bg-white/85 text-[#1e1619] focus:border-[#7a2e45] focus:bg-white focus:scale-105 focus:ring-4 focus:ring-[#9f2b4e]/10"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={FIELD_LABEL}>
                Flat / House / Plot No. <span className="text-[#9f2b4e]">*</span>
              </label>
              <input
                required
                value={flatNo}
                onChange={(e) => setFlatNo(e.target.value)}
                placeholder="e.g. Flat 202, Plot 14"
                className={PILL_INPUT}
              />
            </div>

            <div>
              <label className={FIELD_LABEL}>
                Building / Street <span className="text-[#9f2b4e]">*</span>
              </label>
              <input
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="e.g. Rose Residency, Sector 18"
                className={PILL_INPUT}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={FIELD_LABEL}>
                Area / Locality <span className="text-[#9f2b4e]">*</span>
              </label>
              <input
                required
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g. Indirapuram"
                className={PILL_INPUT}
              />
            </div>

            <div>
              <label className={FIELD_LABEL}>
                City <span className="text-[#9f2b4e]">*</span>
              </label>
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Noida"
                className={PILL_INPUT}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={FIELD_LABEL}>
                State <span className="text-[#9f2b4e]">*</span>
              </label>
              <input
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="e.g. Uttar Pradesh"
                className={PILL_INPUT}
              />
            </div>

            <div>
              <label className={FIELD_LABEL}>
                Pincode <span className="text-[#9f2b4e]">*</span>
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
                className={PILL_INPUT}
              />
            </div>
          </div>

          <div>
            <label className={FIELD_LABEL}>
              Landmark / Note <span className="lowercase text-[#9d888f]">(optional)</span>
            </label>
            <input
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="Near park, gate code, gift note..."
              className={PILL_INPUT}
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