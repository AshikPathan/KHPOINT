"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin/homepage", label: "বড় ব্যানার / স্লাইডার" },
  { href: "/admin/homepage/promos", label: "ছোট প্রচার ব্যানার" },
  { href: "/admin/homepage/testimonials", label: "গ্রাহকদের মতামত" },
  { href: "/admin/homepage/content", label: "অন্যান্য লেখা ও মেনু" },
  { href: "/admin/homepage/subscribers", label: "নিউজলেটার" },
];

export function HomepageTabs() {
  const path = usePathname();
  return (
    <div className="no-scrollbar mb-6 flex gap-1 overflow-x-auto rounded-xl bg-white p-1 shadow-card">
      {TABS.map((t) => (
        <Link key={t.href} href={t.href} className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium ${path === t.href ? "bg-brand text-white" : "text-gray-600 hover:bg-gray-100"}`}>
          {t.label}
        </Link>
      ))}
    </div>
  );
}
