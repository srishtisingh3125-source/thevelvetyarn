import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: Request) {
  const { txnid, amount, productinfo, firstname, email, phone, udf1 = "" } = await req.json();
  const key = process.env.PAYU_MERCHANT_KEY;
  const salt = process.env.PAYU_MERCHANT_SALT;
  if (!key || !salt) {
    return NextResponse.json({ error: "Missing PayU credentials" }, { status: 500 });
  }
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://thevelvetyarn.com"
  ).replace(/\/+$/, "");

  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return NextResponse.json({ error: "Invalid PayU amount" }, { status: 400 });
  }
  const amountStr = numericAmount.toFixed(2);
  const safeUdf1 = String(udf1 ?? "");
  // PayU India standard SHA-512 formula: key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||salt
  const hashString = `${key}|${txnid}|${amountStr}|${productinfo}|${firstname}|${email}|${safeUdf1}|||||||||||${salt}`;
  const hash = crypto.createHash("sha512").update(hashString).digest("hex");

  const actionUrl =
    process.env.PAYU_ENV === "prod"
      ? "https://secure.payu.in/_payment"
      : "https://test.payu.in/_payment";

  return NextResponse.json({
    actionUrl,
    params: {
      key,
      txnid,
      amount: amountStr,
      productinfo,
      firstname,
      email,
      phone,
      udf1: safeUdf1,
      surl: `${siteUrl}/api/payu/callback`,
      furl: `${siteUrl}/api/payu/callback`,
      hash,
    },
  });
}
