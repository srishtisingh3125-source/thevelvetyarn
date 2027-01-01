import { NextRequest, NextResponse } from "next/server";

async function getShiprocketToken() {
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
    throw new Error(data?.message || "Shiprocket authentication failed");
  }
  return data.token as string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const token = await getShiprocketToken();

    const orderDate = new Date().toISOString().slice(0, 16).replace("T", " ");
    const nameParts = String(body.customerName || "Customer").trim().split(/\s+/);
    const firstName = nameParts[0] || "Customer";
    const lastName = nameParts.slice(1).join(" ") || ".";

    const orderItems = Array.isArray(body.items) && body.items.length > 0
      ? body.items.map((item: any, idx: number) => ({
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
            selling_price: String(Number(body.totalAmount || 0)),
          },
        ];

    const payload = {
      order_id: String(body.txnid),
      order_date: orderDate,
      pickup_location: process.env.SHIPROCKET_PICKUP_LOCATION || "Primary",
      billing_customer_name: firstName,
      billing_last_name: lastName,
      billing_address: String(body.address || ""),
      billing_city: String(body.city || "Delhi"),
      billing_pincode: String(body.pincode || "110001"),
      billing_state: String(body.state || "Delhi"),
      billing_country: "India",
      billing_email: String(body.email || "support@thevelvetyarn.com"),
      billing_phone: String(body.phone || "").replace(/\D/g, "").slice(-10),
      shipping_is_billing: true,
      order_items: orderItems,
      payment_method: body.paymentMethod === "COD" ? "COD" : "Prepaid",
      sub_total: Number(body.totalAmount || 0),
      length: Number(body.length || 15),
      breadth: Number(body.breadth || 12),
      height: Number(body.height || 6),
      weight: Number(body.weight || 0.25),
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
      return NextResponse.json(
        { error: srData?.message || "Shiprocket order creation failed", details: srData },
        { status: srRes.status }
      );
    }

    return NextResponse.json({
      shiprocket_order_id: srData.order_id ? String(srData.order_id) : null,
      shipment_id: srData.shipment_id ? String(srData.shipment_id) : null,
      status: srData.status ?? null,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Shiprocket route error" },
      { status: 500 }
    );
  }
}