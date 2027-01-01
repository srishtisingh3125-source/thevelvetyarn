import { createClient } from "@supabase/supabase-js";

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}

export type ShiprocketOrderInput = {
  orderId: string | number;
  txnid: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  pincode: string;
  paymentMethod: "COD" | "PAYU";
  totalAmount: number;
  items: Array<{ id?: string; title?: string; price?: number; qty?: number }>;
  city?: string;
  state?: string;
};

async function getShiprocketToken(): Promise<string> {
  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;
  if (!email || !password) {
    throw new Error("Missing SHIPROCKET_EMAIL or SHIPROCKET_PASSWORD");
  }

  const res = await fetch("https://apiv2.shiprocket.in/v1/external/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok || !data?.token) {
    throw new Error(data?.message || "Shiprocket auth failed");
  }
  return data.token as string;
}

export async function createAndSaveShiprocketOrder(input: ShiprocketOrderInput) {
  const token = await getShiprocketToken();
  const orderDate = new Date().toISOString().slice(0, 16).replace("T", " ");

  const parts = String(input.customerName || "Customer").trim().split(/\s+/);
  const firstName = parts[0] || "Customer";
  const lastName = parts.slice(1).join(" ") || ".";

  const orderItems =
    Array.isArray(input.items) && input.items.length > 0
      ? input.items.map((item, idx) => ({
          name: String(item.title || `Item ${idx + 1}`),
          sku: String(item.id || `TVY-SKU-${idx + 1}`),
          units: Math.max(1, Number(item.qty || 1)),
          selling_price: String(Number(item.price || 0)),
        }))
      : [
          {
            name: "The Velvet Yarn Piece",
            sku: "TVY-PIECE",
            units: 1,
            selling_price: String(Number(input.totalAmount || 0)),
          },
        ];

  const cleanPhone = String(input.phone || "").replace(/\D/g, "").slice(-10);
  const safeOrderId = String(input.txnid || input.orderId || "").trim();
  if (!safeOrderId) {
    throw new Error("Missing order_id / txnid for Shiprocket order");
  }

  const payload = {
    order_id: safeOrderId,
    order_date: orderDate,
    pickup_location: process.env.SHIPROCKET_PICKUP_LOCATION || "Home",
    billing_customer_name: firstName,
    billing_last_name: lastName,
    billing_address: String(input.address || "Address not provided"),
    billing_city: String(input.city || "Noida"),
    billing_pincode: String(input.pincode || "201301"),
    billing_state: String(input.state || "Uttar Pradesh"),
    billing_country: "India",
    billing_email: String(input.email || "support@thevelvetyarn.com"),
    billing_phone: cleanPhone || "9999999999",
    shipping_is_billing: true,
    order_items: orderItems,
    payment_method: input.paymentMethod === "COD" ? "COD" : "Prepaid",
    sub_total: Number(input.totalAmount || 0),
    length: 15,
    breadth: 12,
    height: 6,
    weight: 0.25,
  };

  const srRes = await fetch("https://apiv2.shiprocket.in/v1/external/orders/create/adhoc", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const srData = await srRes.json();
  if (!srRes.ok) {
    throw new Error(srData?.message || "Shiprocket order creation failed");
  }

  const shiprocketOrderId = srData.order_id ? String(srData.order_id) : null;
  const shiprocketShipmentId = srData.shipment_id ? String(srData.shipment_id) : null;

  let dbPersisted = false;
  if (shiprocketOrderId) {
    const supabaseAdmin = getSupabaseAdmin();
    if (supabaseAdmin) {
      const { error } = await supabaseAdmin
        .from("orders")
        .update({
          shiprocket_order_id: shiprocketOrderId,
          shiprocket_shipment_id: shiprocketShipmentId,
        })
        .eq("id", input.orderId);
      if (error) {
        console.error("Failed to persist Shiprocket IDs on order:", error.message);
      } else {
        dbPersisted = true;
      }
    }
  }
  return {
    shiprocket_order_id: shiprocketOrderId,
    shiprocket_shipment_id: shiprocketShipmentId,
    status: srData.status ?? null,
    db_persisted: dbPersisted,
  };
}