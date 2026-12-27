import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendOrderConfirmationEmail, InvoiceItem } from "@/lib/email";

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;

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

export async function POST(req: Request) {
  const formData = await req.formData();
  const status = String(formData.get("status") || "failed");
  const txnid = String(formData.get("txnid") || "");
  const udf1 = String(formData.get("udf1") || "");
  const postedEmail = String(formData.get("email") || "");
  const postedName = String(formData.get("firstname") || "");
  const postedAmount = Number(formData.get("amount") || 0);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  if (status === "success") {
    try {
      const supabaseAdmin = getSupabaseAdmin();
      if (supabaseAdmin && (txnid || udf1)) {
        let order: Record<string, any> | null = null;

        if (txnid) {
          const byTxn = await supabaseAdmin
            .from("orders")
            .select("*")
            .eq("payu_txnid", txnid)
            .maybeSingle();
          if (!byTxn.error && byTxn.data) order = byTxn.data;
        }

        if (!order && udf1) {
          const byId = await supabaseAdmin
            .from("orders")
            .select("*")
            .eq("id", udf1)
            .maybeSingle();
          if (!byId.error && byId.data) order = byId.data;
        }

        if (order) {
          await supabaseAdmin
            .from("orders")
            .update({
              status: "confirmed",
              payment_status: "paid",
              ...(txnid ? { payu_txnid: txnid } : {}),
            })
            .eq("id", order.id);

          const recipientEmail =
            order.customer_email || order.user_email || order.email || postedEmail;

          if (recipientEmail && !order.invoice_sent_at) {
            await sendOrderConfirmationEmail({
              to: String(recipientEmail),
              customerName: order.customer_name ?? (postedName || null),
              orderId: order.id,
              createdAt: order.created_at || new Date().toISOString(),
              paymentMethod: "PayU Online",
              totalAmount: Number(
                order.total_amount ?? order.total ?? (postedAmount || 0)
              ),
              shippingAddress: order.shipping_address ?? order.address ?? null,
              items: parseItems(order.items),
            });

            await supabaseAdmin
              .from("orders")
              .update({ invoice_sent_at: new Date().toISOString() })
              .eq("id", order.id);
          }
        }
      }
    } catch (err) {
      console.error("PayU callback post-processing error:", err);
    }
  }

  return NextResponse.redirect(
    `${siteUrl}/orders?payment=${encodeURIComponent(status)}&txnid=${encodeURIComponent(txnid)}`,
    { status: 303 }
  );
}