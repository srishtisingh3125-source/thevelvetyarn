import Header from "@/components/Header";
export default function PrivacyPage() {
  return (
    <main>
      <Header />
      <article className="max-w-2xl mx-auto px-4 py-8 space-y-4 text-sm text-zinc-700">
        <h1 className="text-2xl font-serif font-bold text-zinc-900">Privacy Policy</h1>
        <p>The Velvet Yarn collects your name, Gmail address, phone number, and delivery address solely to process and deliver your handmade crochet orders.</p>
        <p>Payments are processed securely via PayU India. We never store your card, UPI PIN, or banking details on our servers.</p>
        <p>For any privacy requests or order questions, contact us at <strong>support@thevelvetyarn.com</strong>.</p>
      </article>
    </main>
  );
}
