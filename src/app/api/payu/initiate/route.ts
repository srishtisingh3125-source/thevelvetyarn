import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: Request) {
  const { txnid, amount, productinfo, firstname, email, phone, udf1 = "" } = await req.json();
  const key = process.env.PAYU_MERCHANT_KEY;
  const salt = process.env.PAYU_MERCHANT_SALT;
  if (!key || !salt) {
    return NextResponse.json({ error: "Missing PayU credentials" }, { status: 500 });
  }
  const rawSiteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.thevelvetyarn.com"
  ).trim();
  const siteUrl = (
    /^https?:\/\//i.test(rawSiteUrl) ? rawSiteUrl : `https://${rawSiteUrl}`
  ).replace(/\/+$/, "");

  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return NextResponse.json({ error: "Invalid PayU amount" }, { status: 400 });
  }
  const amountStr = numericAmount.toFixed(2);
  const cleanKey = key.trim();
  const cleanSalt = salt.trim();
  const cleanTxnid = String(txnid ?? "").trim();
  const cleanProductinfo = String(productinfo ?? "").trim();
  const cleanFirstname = String(firstname ?? "").trim();
  const cleanEmail = String(email ?? "").trim();
  const safeUdf1 = String(udf1 ?? "").trim();
  // 10 pipes after udf1: |udf2|udf3|udf4|udf5|||||| (6 trailing pipes)
  const hashString = `${cleanKey}|${cleanTxnid}|${amountStr}|${cleanProductinfo}|${cleanFirstname}|${cleanEmail}|${safeUdf1}||||||||||${cleanSalt}`;
  const hash = crypto.createHash("sha512").update(hashString).digest("hex");

  const actionUrl =
    process.env.PAYU_ENV === "prod"
      ? "https://secure.payu.in/_payment"
      : "https://test.payu.in/_payment";

  const cleanPhone = String(phone ?? "").replace(/\D/g, "").slice(-10);
  if (!cleanTxnid || !cleanProductinfo || !cleanFirstname || !cleanEmail) {
    return NextResponse.json({ error: "Missing required PayU fields" }, { status: 400 });
  }

  return NextResponse.json({
    actionUrl,
    params: {
      key: cleanKey,
      txnid: cleanTxnid,
      amount: amountStr,
      productinfo: cleanProductinfo,
      firstname: cleanFirstname,
      email: cleanEmail,
      phone: cleanPhone,
      udf1: safeUdf1,
      surl: `${siteUrl}/api/payu/callback`,
      furl: `${siteUrl}/api/payu/callback`,
      hash,
    },
  });
}
