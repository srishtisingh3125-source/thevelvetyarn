import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(req: NextRequest) {
  const orderId = (req.nextUrl.searchParams.get("orderId") || "").trim();
  const txnid = (req.nextUrl.searchParams.get("txnid") || "").trim();

  if (!orderId && !txnid) {
    return NextResponse.json({ error: "Missing orderId or txnid" }, { status: 400 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return NextResponse.json({ error: "Server Supabase config missing" }, { status: 500 });
  }

  const supabaseAdmin = createClient(url, serviceKey, {
    auth: { persistSession: false },
  });

  let query = supabaseAdmin
    .from("orders")
    .select(
      "id, txnid, payu_txnid, customer_name, total_amount, payment_method, payment_status, status, items, address, shipping_address, shiprocket_order_id, shiprocket_shipment_id, awb_code, expected_delivery_start, expected_delivery_end, created_at"
    );

  if (orderId && /^\d+$/.test(orderId)) {
    query = query.eq("id", Number(orderId));
  } else if (orderId) {
    query = query.eq("id", orderId);
  } else {
    query = query.or(`txnid.eq.${txnid},payu_txnid.eq.${txnid}`);
  }

  const { data, error } = await query.maybeSingle();
  if (error || !data) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // Require txnid match when both are provided so random IDs cannot be guessed
  const recordTxn = String(data.txnid || data.payu_txnid || "");
  if (txnid && recordTxn && txnid !== recordTxn) {
    return NextResponse.json({ error: "Order mismatch" }, { status: 403 });
  }

  const rawAddr = String(data.shipping_address || data.address || "").trim();
  const maskedAddr =
    rawAddr.length > 14 ? `${rawAddr.slice(0, 6)}••••${rawAddr.slice(-8)}` : rawAddr;

  return NextResponse.json({
    order: {
      id: data.id,
      txnid: data.txnid || data.payu_txnid || null,
      customer_name: data.customer_name || null,
      total_amount: data.total_amount ?? 0,
      payment_method: data.payment_method || null,
      payment_status: data.payment_status || null,
      status: data.status || null,
      items: Array.isArray(data.items) ? data.items : [],
      masked_address: maskedAddr || null,
      shiprocket_order_id: data.shiprocket_order_id ? String(data.shiprocket_order_id) : null,
      shiprocket_shipment_id: data.shiprocket_shipment_id
        ? String(data.shiprocket_shipment_id)
        : null,
      awb_code: data.awb_code || null,
      expected_delivery_start: data.expected_delivery_start || null,
      expected_delivery_end: data.expected_delivery_end || null,
      created_at: data.created_at || null,
    },
  });
}