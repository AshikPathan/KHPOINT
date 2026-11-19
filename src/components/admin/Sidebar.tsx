"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChartColumn, ClipboardList, ExternalLink, FileText, Globe, House, Layers, LayoutDashboard, LogOut, Menu, Package,
  Settings, Ticket, UserCog, Users, X, KeyRound, Activity,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { img } from "@/lib/format";

const NAV = [
  { href: "/admin", label: "ড্যাশবোর্ড", icon: LayoutDashboard, perm: "dashboard" },
  { href: "/admin/orders", label: "অর্ডার", icon: ClipboardList, perm: "orders" },
  { href: "/admin/products", label: "পণ্য", icon: Package, perm: "products" },
  { href: "/admin/categories", label: "ক্যাটাগরি", icon: Layers, perm: "categories" },
  { href: "/admin/customers", label: "গ্রাহক", icon: Users, perm: "customers" },
  { href: "/admin/coupons", label: "কুপন", icon: Ticket, perm: "coupons" },
  { href: "/admin/homepage", label: "হোমপেজ", icon: House, perm: "homepage" },
  { href: "/admin/pages", label: "পেজ", icon: FileText, perm: "pages" },
  { href: "/admin/reports", label: "রিপোর্ট", icon: ChartColumn, perm: "reports" },
  { href: "/admin/seo", label: "SEO", icon: Globe, perm: "seo" },
  { href: "/admin/tracking", label: "ট্র্যাকিং", icon: Activity, perm: "seo" },
  { href: "/admin/settings", label: "সাইট সেটিং", icon: Settings, perm: "settings" },
  { href: "/admin/staff", label: "স্টাফ", icon: UserCog, perm: "staff" },
];

type Props = { name: string; email: string; role: string; permissions: string[]; avatar?: string; logoUrl?: string; pending: number };

export function Sidebar(p: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const allowed = NAV.filter((n) => p.role === "admin" || p.permissions.includes(n.perm));
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  async function logout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    window.location.href = "/admin/login";
  }

  const nav = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 py-5">
        <Link href="/admin"><Logo logoUrl={p.logoUrl} light tagline="অ্যাডমিন প্যানেল" /></Link>
        <button className="text-white lg:hidden" onClick={() => setOpen(false)} aria-label="বন্ধ করুন"><X className="h-5 w-5" /></button>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {allowed.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              active(n.href) ? "bg-white text-brand" : "text-white/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            <n.icon className="h-[18px] w-[18px]" />
            {n.label}
            {n.href === "/admin/orders" && p.pending > 0 && (
              <span className="ml-auto rounded-full bg-amber-400 px-2 text-xs font-bold text-brand">{p.pending.toLocaleString("bn-BD")}</span>
            )}
          </Link>
        ))}
      </nav>
      <div className="space-y-0.5 border-t border-white/10 p-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/80 hover:bg-white/10">
          <ExternalLink className="h-4 w-4" /> সাইট দেখুন
        </Link>
        <Link href="/admin/account" className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${active("/admin/account") ? "bg-white text-brand" : "text-white/80 hover:bg-white/10"}`}>
          <KeyRound className="h-4 w-4" /> অ্যাকাউন্ট সেটিং
        </Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/80 hover:bg-white/10">
          <LogOut className="h-4 w-4" /> লগআউট
        </button>
        <div className="mt-2 flex items-center gap-3 rounded-lg bg-white/5 px-3 py-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-white/20">
            {p.avatar ? <img src={img(p.avatar, 80)} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center font-bold text-white">{p.name.slice(0, 1)}</span>}
          </span>
          <span className="min-w-0 text-xs">
            <span className="block truncate font-semibold text-white">{p.name}</span>
            <span className="block truncate text-white/60">{p.role === "admin" ? "অ্যাডমিন" : "স্টাফ"}</span>
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="no-print sticky top-0 z-30 flex items-center gap-3 bg-brand px-4 py-3 lg:hidden">
        <button onClick={() => setOpen(true)} className="text-white" aria-label="মেনু"><Menu className="h-6 w-6" /></button>
        <Logo logoUrl={p.logoUrl} light />
      </div>
      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-64 bg-brand lg:block">{nav}</aside>
      {open && (
        <div className="no-print fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-brand">{nav}</aside>
        </div>
      )}
    </>
  );
}
