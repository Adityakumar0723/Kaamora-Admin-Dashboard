"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, IndianRupee, MapPin, ToggleLeft, LogOut } from "lucide-react";

const ITEMS = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/pricing", label: "Pricing & Commission", icon: IndianRupee },
  { href: "/locations", label: "Cities & Pincodes", icon: MapPin },
  { href: "/features", label: "Feature Flags", icon: ToggleLeft },
];

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <aside className="w-60 shrink-0 border-r border-[var(--line)] bg-white min-h-screen p-4 flex flex-col">
      <div className="px-2 mb-6">
        <h1 className="font-extrabold text-[var(--ink)]">Kaamora Control Center</h1>
        <p className="text-[11px] text-[var(--ink-500)]">Regulates the live KAAMORA app</p>
      </div>
      <nav className="space-y-1 flex-1">
        {ITEMS.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                active ? "bg-[var(--brand)] text-white" : "text-[var(--ink)] hover:bg-[var(--cream)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <button
        onClick={logout}
        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-[var(--ink-500)] hover:bg-[var(--cream)]"
      >
        <LogOut className="h-4 w-4" />
        Sign out
      </button>
    </aside>
  );
}
