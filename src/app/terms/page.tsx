import Header from "@/components/Header";
export default function TermsPage() {
  return (
    <main>
      <Header />
      <article className="max-w-2xl mx-auto px-4 py-8 space-y-4 text-sm text-zinc-700">
        <h1 className="text-2xl font-serif font-bold text-zinc-900">Terms & Conditions</h1>
        <p>Every piece at The Velvet Yarn is handmade. Slight variations in stitch tension and color tone make each item unique.</p>
        <p>Cash on Delivery (COD) and prepaid PayU orders are confirmed once placed. Dispatch timelines vary by custom order load.</p>
        <p>For support, exchanges, or damaged-on-arrival claims, email <strong>support@thevelvetyarn.com</strong> within 48 hours of delivery with an unboxing video.</p>
      </article>
    </main>
  );
}
