"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Heart, Package, ShieldCheck } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function BottomNav() {
  const pathname = usePathname();
  const { isAdmin } = useStore();

  const items = [
    { href: "/", label: "Home", icon: Home },
    { href: "/saved", label: "Saved", icon: Heart },
    { href: "/orders", label: "Orders", icon: Package },
    ...(isAdmin ? [{ href: "/admin", label: "Admin", icon: ShieldCheck }] : []),
  ];

  return (
    <nav className="fixed bottom-3 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
      <div className="pointer-events-auto bg-white/95 backdrop-blur-md border border-zinc-200/80 shadow-lg rounded-full px-3 py-1.5 flex items-center gap-2">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center justify-center px-4 py-1.5 rounded-full text-[10px] font-semibold transition ${
                active
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
