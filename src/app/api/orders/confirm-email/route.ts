import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendOrderConfirmationEmail, InvoiceItem } from "@/lib/email";

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  }

  return createClient(url, serviceKey, {
    auth: { persistSession: false },
  });
}

function parseItems(raw: unknown): InvoiceItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => ({
    title: String(item?.title ?? item?.name ?? "Crochet Item"),
    quantity: Number(item?.quantity ?? item?.qty ?? 1) || 1,
    price: Number(item?.price ?? item?.unit_price ?? 0) || 0,
  }));
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const orderId = body?.orderId;

    if (!orderId) {
      return NextResponse.json({ error: "orderId is required." }, { status: 400 });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data: order, error: fetchError } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .single();

    if (fetchError || !order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.invoice_sent_at) {
      return NextResponse.json({ ok: true, alreadySent: true });
    }

    const recipientEmail =
      order.customer_email || order.user_email || order.email || body?.email;

    if (!recipientEmail) {
      return NextResponse.json(
        { error: "Customer email not found on order." },
        { status: 400 }
      );
    }

    const items = parseItems(order.items ?? body?.items);
    const totalAmount = Number(
      order.total_amount ?? order.total ?? body?.totalAmount ?? 0
    );

    await sendOrderConfirmationEmail({
      to: String(recipientEmail),
      customerName: order.customer_name ?? body?.customerName ?? null,
      orderId: order.id,
      createdAt: order.created_at || new Date().toISOString(),
      paymentMethod: String(order.payment_method ?? body?.paymentMethod ?? "Online / COD"),
      totalAmount,
      shippingAddress: order.shipping_address ?? order.address ?? body?.shippingAddress ?? null,
      items,
    });

    await supabaseAdmin
      .from("orders")
      .update({ invoice_sent_at: new Date().toISOString() })
      .eq("id", order.id);

    return NextResponse.json({ ok: true, sent: true });
  } catch (err: any) {
    console.error("confirm-email error:", err);
    return NextResponse.json(
      { error: err?.message ?? "Failed to send confirmation email." },
      { status: 500 }
    );
  }
}