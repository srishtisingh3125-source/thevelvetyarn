import nodemailer from "nodemailer";
import { formatOrderId, getShippingWindow } from "./shipping";

export interface InvoiceItem {
  title: string;
  quantity: number;
  price: number;
}

export interface OrderConfirmationEmailPayload {
  to: string;
  customerName?: string | null;
  orderId: string | number;
  createdAt: string;
  paymentMethod: string;
  totalAmount: number;
  shippingAddress?: string | null;
  items: InvoiceItem[];
}

function createTransport() {
  const host = process.env.SMTP_HOST || "smtp.hostinger.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER || "support@thevelvetyarn.com";
  const pass = process.env.SMTP_PASS;

  if (!pass) {
    throw new Error("Missing SMTP_PASS environment variable for Hostinger email.");
  }

 return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port === 587,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: { user, pass },
  });
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendOrderConfirmationEmail(payload: OrderConfirmationEmailPayload) {
  const transporter = createTransport();
  const displayId = formatOrderId(payload.orderId);
  const shipping = getShippingWindow(payload.createdAt || new Date().toISOString());
  const rawFrom = (process.env.MAIL_FROM || "The Velvet Yarn <support@thevelvetyarn.com>").trim();
  const from = rawFrom.replace(/^["']+|["']+$/g, "").trim() || "The Velvet Yarn <support@thevelvetyarn.com>";
  const to = String(payload.to || "").trim();
  if (!to) {
    throw new Error("Missing recipient email address for order confirmation.");
  }

  const rowsHtml =
    payload.items.length > 0
      ? payload.items
          .map((item) => {
            const qty = Number(item.quantity || 1);
            const price = Number(item.price || 0);
            return `
              <tr>
                <td style="padding:8px;border-bottom:1px solid #f0e6e8;">${escapeHtml(item.title)}</td>
                <td style="padding:8px;border-bottom:1px solid #f0e6e8;text-align:center;">${qty}</td>
                <td style="padding:8px;border-bottom:1px solid #f0e6e8;text-align:right;">&#8377;${(qty * price).toLocaleString("en-IN")}</td>
              </tr>`;
          })
          .join("")
      : `
        <tr>
          <td style="padding:8px;border-bottom:1px solid #f0e6e8;">Crochet Order (${escapeHtml(displayId)})</td>
          <td style="padding:8px;border-bottom:1px solid #f0e6e8;text-align:center;">1</td>
          <td style="padding:8px;border-bottom:1px solid #f0e6e8;text-align:right;">&#8377;${Number(payload.totalAmount || 0).toLocaleString("en-IN")}</td>
        </tr>`;

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#18181b;line-height:1.5;">
      <h2 style="margin-bottom:4px;">The Velvet Yarn &#8212; Order Confirmed</h2>
      <p style="margin-top:0;color:#52525b;">Hi ${escapeHtml(payload.customerName || "there")},</p>
      <p>
        Thank you for your order. Your payment/order is confirmed, and our team is preparing your
        handcrafted pieces for dispatch via <strong>Shiprocket</strong>.
      </p>
      <div style="background:#fafafa;border:1px solid #e4e4e7;border-radius:8px;padding:12px 16px;margin:16px 0;">
        <p style="margin:4px 0;"><strong>Order ID:</strong> ${escapeHtml(displayId)}</p>
        <p style="margin:4px 0;"><strong>Payment Method:</strong> ${escapeHtml(payload.paymentMethod)}</p>
        <p style="margin:4px 0;"><strong>Expected Delivery Window:</strong> ${escapeHtml(shipping.label)}</p>
        ${
          payload.shippingAddress
            ? `<p style="margin:4px 0;"><strong>Delivery Address:</strong> ${escapeHtml(payload.shippingAddress)}</p>`
            : ""
        }
      </div>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;">
        <thead>
          <tr style="background:#f4f4f5;text-align:left;">
            <th style="padding:8px;">Item</th>
            <th style="padding:8px;text-align:center;">Qty</th>
            <th style="padding:8px;text-align:right;">Amount</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
        <tfoot>
          <tr>
            <td colspan="2" style="padding:10px 8px;text-align:right;"><strong>Total Paid / Payable</strong></td>
            <td style="padding:10px 8px;text-align:right;"><strong>&#8377;${Number(payload.totalAmount || 0).toLocaleString("en-IN")}</strong></td>
          </tr>
        </tfoot>
      </table>
      <p style="font-size:13px;color:#52525b;">
        Tracking details will follow once your parcel is handed over to Shiprocket. If you need any
        help, reply to this email at support@thevelvetyarn.com.
      </p>
      <p style="margin-top:20px;">Warmly,<br /><strong>The Velvet Yarn Team</strong></p>
    </div>
  `;

  return transporter.sendMail({
    from,
    to,
    replyTo: "support@thevelvetyarn.com",
    subject: `Order Confirmed (${displayId}) - Invoice & Delivery Estimate`,
    html,
  });
}
