import type { Metadata, Viewport } from "next";
import { EB_Garamond } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import AuthModal from "@/components/AuthModal";
import BottomNav from "@/components/BottomNav";

const editorialSerif = EB_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: "The Velvet Yarn | Handmade Crochet India",
  description: "Aesthetic handmade crochet bouquets, tops, bags, plushies & keychains.",
  icons: {
    icon: "/logo.jpg",
    shortcut: "/logo.jpg",
    apple: "/logo.jpg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={editorialSerif.variable}>
      <body className="velvet-atelier-bg text-[#1e1619] font-serif font-normal antialiased selection:bg-[#fde8ef] selection:text-[#7c1d3b] pb-24">
        <StoreProvider>
          {children}
          <AuthModal />
          <BottomNav />
        </StoreProvider>
      </body>
    </html>
  );
}
