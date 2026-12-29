import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import AuthModal from "@/components/AuthModal";
import BottomNav from "@/components/BottomNav";

const playfair = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-serif",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "The Velvet Yarn | Handmade Crochet India",
  description: "Aesthetic handmade crochet bouquets, tops, bags, plushies & keychains.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${plusJakarta.variable}`}>
      <body className="velvet-atelier-bg text-[#1e1619] font-sans antialiased selection:bg-[#fde8ef] selection:text-[#7c1d3b] pb-24">
        <StoreProvider>
          {children}
          <AuthModal />
          <BottomNav />
        </StoreProvider>
      </body>
    </html>
  );
}
