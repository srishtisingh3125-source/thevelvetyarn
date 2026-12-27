import Link from "next/link";
import Header from "@/components/Header";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-rose-50/30 pb-14">
      <Header showBack backHref="/" />
      <article className="max-w-2xl mx-auto px-4 py-6 sm:py-8 space-y-6 text-sm text-zinc-700">
        <div className="bg-white rounded-3xl border border-rose-100 p-5 sm:p-7 space-y-4 shadow-sm">
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-wider text-rose-600 font-semibold">
              Store Policies
            </p>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-zinc-900">
              Terms &amp; Conditions
            </h1>
          </div>

          <p className="leading-relaxed">
            Every piece at <strong>The Velvet Yarn</strong> is handcrafted in small batches. Slight
            variations in stitch tension, yarn dye lot, and color tone make each item unique.
          </p>
          <p className="leading-relaxed">
            Cash on Delivery (COD) and prepaid PayU orders are confirmed once recorded. Standard
            dispatch is fulfilled via <strong>Shiprocket</strong> with an estimated{" "}
            <strong>7–9 day</strong> delivery window.
          </p>
        </div>

        <section
          id="refund-policy"
          className="bg-white rounded-3xl border border-rose-100 p-5 sm:p-7 space-y-3 shadow-sm scroll-mt-24"
        >
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-semibold">
            7-Day Refund Window
          </div>
          <h2 className="text-xl font-serif font-bold text-zinc-900">
            Refund &amp; Return Policy
          </h2>
          <p className="leading-relaxed">
            You are eligible for a refund within <strong>7 days from the delivered date</strong> as
            recorded by our courier partner.
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-zinc-600">
            <li>Items must be unused, unwashed, and in their original packaging.</li>
            <li>For damaged or defective items, share a clear unboxing video with your order ID.</li>
            <li>Approved refunds are processed back to the original payment method after inspection.</li>
          </ul>
          <p className="leading-relaxed pt-1">
            To start a return or refund request, email{" "}
            <a
              href="mailto:support@thevelvetyarn.com"
              className="font-semibold text-rose-700 underline underline-offset-2"
            >
              support@thevelvetyarn.com
            </a>{" "}
            with your order ID.
          </p>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500 px-1">
          <Link href="/privacy" className="underline hover:text-zinc-900">
            Privacy Policy
          </Link>
          <Link href="/orders" className="underline hover:text-zinc-900">
            Back to My Orders
          </Link>
        </div>
      </article>
    </main>
  );
}