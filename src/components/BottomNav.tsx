"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Package, ShieldCheck } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function BottomNav() {
  const pathname = usePathname();
  const { isAdmin } = useStore();

  const items = [
    { href: "/", label: "Home", icon: Home, yarnColor: "text-[#4a6b5d]" },
    { href: "/orders", label: "Orders", icon: Package, yarnColor: "text-[#6b4c7a]" },
    ...(isAdmin
      ? [{ href: "/admin", label: "Admin", icon: ShieldCheck, yarnColor: "text-[#c88a2e]" }]
      : []),
  ];

  return (
    <nav
      aria-label="Primary navigation"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom, 0px))" }}
      className="fixed bottom-0 inset-x-0 z-30 flex justify-center px-4 pointer-events-none"
    >
      <div className="pointer-events-auto bg-[#fffaf8]/95 backdrop-blur-xl border border-[#e6d2cb] shadow-[0_14px_34px_-14px_rgba(43,20,29,0.35)] rounded-full px-2.5 py-1.5 flex items-center gap-1.5">
        {items.map(({ href, label, icon: Icon, yarnColor }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`min-h-[44px] min-w-[68px] flex flex-col items-center justify-center px-4 py-1.5 rounded-full text-[10px] font-semibold tracking-wide transition-all duration-200 active:scale-95 ${
                active
                  ? "velvet-btn-primary text-[#fdf7f8] shadow-sm"
                  : "text-[#5c4f54] hover:text-[#1e1619] hover:bg-[#f5ece8]"
              }`}
            >
              <Icon
                className={`w-4 h-4 mb-0.5 ${active ? "text-[#fdf7f8]" : yarnColor}`}
                strokeWidth={active ? 2 : 1.9}
              />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
