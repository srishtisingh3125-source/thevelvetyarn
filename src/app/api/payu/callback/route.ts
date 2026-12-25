import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const formData = await req.formData();
  const status = String(formData.get("status") || "failed");
  const txnid = String(formData.get("txnid") || "");
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return NextResponse.redirect(
    `${siteUrl}/orders?payment=${encodeURIComponent(status)}&txnid=${encodeURIComponent(txnid)}`,
    { status: 303 }
  );
}
