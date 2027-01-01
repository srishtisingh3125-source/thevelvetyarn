import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendOrderConfirmationEmail, InvoiceItem } from "@/lib/email";
import { createAndSaveShiprocketOrder } from "@/lib/shiprocket";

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
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid callback payload" }, { status: 400 });
  }

  const rawStatus = String(formData.get("status") || "failed").trim();
  const status = rawStatus.toLowerCase();
  const txnid = String(formData.get("txnid") || "").trim();
  const udf1 = String(formData.get("udf1") || "").trim();
  const postedEmail = String(formData.get("email") || "").trim();
  const postedName = String(formData.get("firstname") || "").trim();
  const postedAmount = Number(formData.get("amount") || 0);

  const rawSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.thevelvetyarn.com").trim();
  const siteUrl = (/^https?:\/\//i.test(rawSiteUrl) ? rawSiteUrl : `https://${rawSiteUrl}`).replace(/\/+$/, "");
  let srOrderId = "";
  let resolvedOrderId = udf1;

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
          resolvedOrderId = String(order.id ?? udf1);
          const { error: statusUpdateError } = await supabaseAdmin
            .from("orders")
            .update({
              payment_status: "paid",
              ...(txnid ? { payu_txnid: txnid } : {}),
            })
            .eq("id", order.id);

          if (statusUpdateError) {
            console.error("PayU callback orders update failed:", statusUpdateError);
          }

          srOrderId = order.shiprocket_order_id ? String(order.shiprocket_order_id) : "";
          const rawAddr = String(order.shipping_address ?? order.address ?? "").trim();
          const pinMatch = rawAddr.match(/\b(\d{6})\b/);
          const recipientEmail =
            order.customer_email || order.user_email || order.email || postedEmail;

          if (!srOrderId) {
            try {
              const srResult = await createAndSaveShiprocketOrder({
                orderId: order.id,
                txnid: String(order.txnid || order.payu_txnid || txnid || order.id),
                customerName: String(order.customer_name || postedName || "Customer"),
                email: String(recipientEmail || "support@thevelvetyarn.com"),
                phone: String(order.phone || ""),
                address: rawAddr,
                pincode: pinMatch ? pinMatch[1] : "201301",
                paymentMethod: "PAYU",
                totalAmount: Number(
                  order.total_amount ?? order.total ?? (postedAmount || 0)
                ),
                items: Array.isArray(order.items) ? order.items : [],
              });
              if (srResult.shiprocket_order_id) {
                srOrderId = srResult.shiprocket_order_id;
                await supabaseAdmin
                  .from("orders")
                  .update({
                    shiprocket_order_id: srResult.shiprocket_order_id,
                    shiprocket_shipment_id: srResult.shiprocket_shipment_id,
                  })
                  .eq("id", order.id);
              }
            } catch (srErr) {
              console.error("Shiprocket prepaid order creation failed:", srErr);
            }
          }

          if (recipientEmail && !order.invoice_sent_at) {
            try {
              await sendOrderConfirmationEmail({
                to: String(recipientEmail),
                customerName: order.customer_name ?? (postedName || null),
                orderId: order.id,
                createdAt: order.created_at || new Date().toISOString(),
                paymentMethod: "PayU Online",
                totalAmount: Number(
                  order.total_amount ?? order.total ?? (postedAmount || 0)
                ),
                shippingAddress: rawAddr || null,
                items: parseItems(order.items),
              });

              await supabaseAdmin
                .from("orders")
                .update({ invoice_sent_at: new Date().toISOString() })
                .eq("id", order.id);
            } catch (mailErr) {
              console.error("Order confirmation email failed (non-blocking):", mailErr);
            }
          }
        }
      }
    } catch (err) {
      console.error("PayU callback post-processing error:", err);
    }
  }

  const srParam = srOrderId ? `&srOrderId=${encodeURIComponent(srOrderId)}` : "";
  const idParam = resolvedOrderId ? `&orderId=${encodeURIComponent(resolvedOrderId)}` : "";

  return NextResponse.redirect(
    `${siteUrl}/orders?payment=${encodeURIComponent(status)}&txnid=${encodeURIComponent(txnid)}${idParam}${srParam}`,
    { status: 303 }
  );
}