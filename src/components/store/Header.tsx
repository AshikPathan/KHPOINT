"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { ChevronRight, Heart, Menu, Search, ShoppingCart, User, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Icon } from "@/lib/icons";
import { cartCount, useCart } from "@/lib/cart";
import { bn } from "@/lib/format";

type Props = {
  siteName: string;
  tagline: string;
  logoUrl?: string;
  menu: { label: string; href: string }[];
  categories: { name: string; slug: string; icon?: string }[];
};

function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

function SearchBox({ className = "" }: { className?: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  return (
    <form
      className={`relative ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : "/shop");
      }}
    >
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="পণ্য, ব্র্যান্ড বা আরও কিছু খুঁজুন..."
        className="h-12 w-full rounded-full border border-gray-200 bg-white pl-5 pr-16 text-sm shadow-sm outline-none focus:border-brand"
        aria-label="পণ্য খুঁজুন"
      />
      <button
        type="submit"
        className="absolute right-1 top-1 flex h-10 w-12 items-center justify-center rounded-full bg-brand text-white hover:bg-brand-light"
        aria-label="খুঁজুন"
      >
        <Search className="h-5 w-5" />
      </button>
    </form>
  );
}

function Badge({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span className="absolute -right-2 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
      {bn(n)}
    </span>
  );
}

export function Header({ siteName, tagline, logoUrl, menu, categories }: Props) {
  const pathname = usePathname();
  const mounted = useMounted();
  const items = useCart((s) => s.items);
  const wish = useCart((s) => s.wishlist);
  const [drawer, setDrawer] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const catRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDrawer(false);
    setCatOpen(false);
  }, [pathname]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(e.target as Node)) setCatOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href.split("?")[0]) && href !== "/");

  return (
    <header className="bg-cream">
      <div className="container-x flex items-center gap-4 py-4 md:gap-8 md:py-5">
        <button className="-ml-1 p-1 md:hidden" onClick={() => setDrawer(true)} aria-label="মেনু খুলুন">
          <Menu className="h-6 w-6" />
        </button>
        <Link href="/" className="shrink-0" aria-label={siteName}>
          <Logo logoUrl={logoUrl} name={siteName} tagline={tagline} />
        </Link>
        <Suspense fallback={<div className="hidden flex-1 md:block" />}>
          <SearchBox className="hidden max-w-[560px] flex-1 md:block" />
        </Suspense>
        <nav className="ml-auto flex items-center gap-5 md:gap-9">
          <Link href="/track-order" className="hidden flex-col items-center gap-1 text-xs text-gray-700 hover:text-brand sm:flex">
            <User className="h-6 w-6" strokeWidth={1.6} />
            অ্যাকাউন্ট
          </Link>
          <Link href="/wishlist" className="flex flex-col items-center gap-1 text-xs text-gray-700 hover:text-brand">
            <span className="relative">
              <Heart className="h-6 w-6" strokeWidth={1.6} />
              <Badge n={mounted ? wish.length : 0} />
            </span>
            <span className="hidden sm:block">উইশলিস্ট</span>
          </Link>
          <Link href="/cart" className="flex flex-col items-center gap-1 text-xs text-gray-700 hover:text-brand">
            <span className="relative">
              <ShoppingCart className="h-6 w-6" strokeWidth={1.6} />
              <Badge n={mounted ? cartCount(items) : 0} />
            </span>
            <span className="hidden sm:block">কার্ট</span>
          </Link>
        </nav>
      </div>

      <div className="container-x pb-3 md:hidden">
        <Suspense fallback={null}>
          <SearchBox />
        </Suspense>
      </div>

      <div className="container-x hidden items-center gap-8 pb-4 md:flex">
        <div className="relative" ref={catRef}>
          <button
            onClick={() => setCatOpen((v) => !v)}
            className="flex h-11 w-[210px] items-center gap-3 rounded-lg bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-light"
            aria-expanded={catOpen}
          >
            <Menu className="h-5 w-5" />
            সব ক্যাটাগরি
          </button>
          {catOpen && (
            <div className="absolute left-0 top-12 z-40 w-64 rounded-xl border border-gray-100 bg-white py-2 shadow-xl">
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/category/${c.slug}`}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-brand-soft"
                >
                  <Icon name={c.icon} className="h-4 w-4 text-brand" />
                  {c.name}
                </Link>
              ))}
              <Link href="/categories" className="flex items-center gap-1 px-4 py-2.5 text-sm font-semibold text-brand">
                সব দেখুন <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
        <nav className="flex flex-wrap items-center gap-x-9 gap-y-2">
          {menu.map((m) => (
            <Link
              key={m.href + m.label}
              href={m.href}
              className={`relative py-2 text-[15px] font-medium hover:text-brand ${
                isActive(m.href) ? "text-gray-900 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded after:bg-brand" : "text-gray-700"
              }`}
            >
              {m.label}
            </Link>
          ))}
        </nav>
      </div>

      {drawer && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 w-[82%] max-w-sm overflow-y-auto bg-white p-5">
            <div className="mb-6 flex items-center justify-between">
              <Logo logoUrl={logoUrl} name={siteName} />
              <button onClick={() => setDrawer(false)} aria-label="বন্ধ করুন">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="space-y-1">
              {menu.map((m) => (
                <Link key={m.href + m.label} href={m.href} className="block rounded-lg px-3 py-2.5 font-medium hover:bg-brand-soft">
                  {m.label}
                </Link>
              ))}
            </div>
            <p className="mb-2 mt-6 px-3 text-xs font-semibold text-gray-500">ক্যাটাগরি</p>
            {categories.map((c) => (
              <Link key={c.slug} href={`/category/${c.slug}`} className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-brand-soft">
                <Icon name={c.icon} className="h-4 w-4 text-brand" />
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
