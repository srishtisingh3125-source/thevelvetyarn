import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import AuthModal from "@/components/AuthModal";
import BottomNav from "@/components/BottomNav";

export const metadata: Metadata = {
  title: "The Velvet Yarn | Handmade Crochet India",
  description: "Aesthetic handmade crochet bouquets, tops, bags, plushies & keychains.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#FAF8F6] text-zinc-900 pb-24 antialiased">
        <StoreProvider>
          {children}
          <AuthModal />
          <BottomNav />
        </StoreProvider>
      </body>
    </html>
  );
}
