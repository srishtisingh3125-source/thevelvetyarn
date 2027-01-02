import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

type OrderRow = Record<string, any>;

function mapSafeOrder(data: OrderRow) {
  const rawAddr = String(data.shipping_address || data.address || "").trim();
  const maskedAddr =
    rawAddr.length > 14 ? `${rawAddr.slice(0, 6)}••••${rawAddr.slice(-8)}` : rawAddr;

  return {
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
  };
}

function isOrderOwner(row: OrderRow, userId: string, emailLower: string): boolean {
  if (row.user_id && String(row.user_id) === userId) return true;
  if (emailLower) {
    const emails = [row.user_email, row.customer_email, row.email]
      .map((v) => String(v || "").trim().toLowerCase())
      .filter(Boolean);
    if (emails.includes(emailLower)) return true;
  }
  return false;
}

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return NextResponse.json(
      { error: "Server Supabase config missing" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }

  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.match(/^Bearer\s+(.+)$/i)?.[1]?.trim() || "";
  if (!token) {
    return NextResponse.json(
      { error: "Please sign in to view your orders." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const supabaseAdmin = createClient(url, serviceKey, {
    auth: { persistSession: false },
  });

  const { data: authData, error: authError } = await supabaseAdmin.auth.getUser(token);
  if (authError || !authData?.user) {
    return NextResponse.json(
      { error: "Session expired. Please sign in again." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const authUser = authData.user;
  const authEmail = (authUser.email || "").trim().toLowerCase();

  const orderId = (req.nextUrl.searchParams.get("orderId") || "").trim();
  const txnid = (req.nextUrl.searchParams.get("txnid") || "").trim();

  // Single-order lookup (strictly scoped to the signed-in owner)
  if (orderId || txnid) {
    let found: OrderRow | null = null;

    if (orderId) {
      const idVal = /^\d+$/.test(orderId) ? Number(orderId) : orderId;
      const byId = await supabaseAdmin
        .from("orders")
        .select("*")
        .eq("id", idVal)
        .maybeSingle();
      if (!byId.error && byId.data) {
        found = byId.data as OrderRow;
      }
    }

    if (!found && txnid) {
      const byTxn = await supabaseAdmin
        .from("orders")
        .select("*")
        .eq("txnid", txnid)
        .maybeSingle();
      if (!byTxn.error && byTxn.data) {
        found = byTxn.data as OrderRow;
      } else {
        const byPayuTxn = await supabaseAdmin
          .from("orders")
          .select("*")
          .eq("payu_txnid", txnid)
          .maybeSingle();
        if (!byPayuTxn.error && byPayuTxn.data) {
          found = byPayuTxn.data as OrderRow;
        }
      }
    }

    if (!found || !isOrderOwner(found, authUser.id, authEmail)) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const recordTxn = String(found.txnid || found.payu_txnid || "");
    if (orderId && txnid && recordTxn && txnid !== recordTxn) {
      return NextResponse.json(
        { error: "Order mismatch" },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json({ order: mapSafeOrder(found) }, { headers: NO_STORE_HEADERS });
  }

  // Multi-order history for the signed-in user
  const queries = [
    supabaseAdmin
      .from("orders")
      .select("*")
      .eq("user_id", authUser.id)
      .order("created_at", { ascending: false }),
  ];

  if (authEmail) {
    queries.push(
      supabaseAdmin
        .from("orders")
        .select("*")
        .ilike("user_email", authEmail)
        .order("created_at", { ascending: false }),
      supabaseAdmin
        .from("orders")
        .select("*")
        .ilike("customer_email", authEmail)
        .order("created_at", { ascending: false })
    );
  }

  const results = await Promise.all(queries);
  const anySucceeded = results.some((r) => !r.error);
  if (!anySucceeded) {
    console.error(
      "Orders list fetch failed:",
      results.map((r) => r.error?.message).filter(Boolean)
    );
    return NextResponse.json(
      { error: "Could not load orders right now." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }

  const deduped = new Map<string, OrderRow>();
  for (const res of results) {
    if (res.error || !Array.isArray(res.data)) continue;
    for (const row of res.data as OrderRow[]) {
      if (isOrderOwner(row, authUser.id, authEmail)) {
        deduped.set(String(row.id), row);
      }
    }
  }

  const orders = Array.from(deduped.values())
    .sort(
      (a, b) =>
        new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
    )
    .map(mapSafeOrder);

  return NextResponse.json({ orders }, { headers: NO_STORE_HEADERS });
}