"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { ChevronRight, Flame, Heart, House, LayoutGrid, Menu, Percent, Search, ShoppingBag, ShoppingCart, Sparkles, Truck, User, X, type LucideIcon } from "lucide-react";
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

/**
 * মেনুর কোন লিংক এখন চালু — পেজ আর লিংকের প্যারামিটার (যেমন ?sort=offer) দুটোই মিলিয়ে।
 * শপ, অফার, নতুন পণ্য, সেরা বিক্রি একই /shop পেজ, তাই শুধু পেজ মেলালে সবগুলো একসাথে চালু দেখাত।
 */
function menuActive(href: string, pathname: string, params: URLSearchParams | null) {
  const [path, query = ""] = href.split("?");
  if (path === "/") return pathname === "/";
  if (pathname !== path && !pathname.startsWith(path + "/")) return false;
  const want = new URLSearchParams(query);
  const sort = params?.get("sort") ?? "";
  if ([...want.keys()].length === 0) return !sort;
  for (const [k, v] of want) if ((params?.get(k) ?? "") !== v) return false;
  return true;
}

/** মেনুর লিংকের সাথে মানানসই আইকন (অ্যাডমিন থেকে মেনু বদলালেও লিংক দেখে বেছে নেয়) */
function menuIcon(href: string): LucideIcon | null {
  if (href === "/") return House;
  if (href.includes("sort=offer")) return Percent;
  if (href.includes("sort=new")) return Sparkles;
  if (href.includes("sort=popular")) return Flame;
  if (href.startsWith("/track-order")) return Truck;
  if (href.startsWith("/categor")) return LayoutGrid;
  if (href.startsWith("/shop")) return ShoppingBag;
  return null;
}

function MenuLinks({ menu, params, variant }: { menu: Props["menu"]; params: URLSearchParams | null; variant: "bar" | "drawer" }) {
  const pathname = usePathname();
  return (
    <>
      {menu.map((m) => {
        const active = menuActive(m.href, pathname, params);
        const I = menuIcon(m.href);
        return variant === "bar" ? (
          <Link
            key={m.href + m.label}
            href={m.href}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-[15px] font-medium transition-colors ${
              active ? "bg-brand text-white shadow-sm" : "text-gray-700 hover:bg-brand-soft hover:text-brand"
            }`}
          >
            {I && <I className={`h-4 w-4 ${active ? "text-brand-lime" : "text-brand/70"}`} strokeWidth={1.8} />}
            {m.label}
          </Link>
        ) : (
          <Link
            key={m.href + m.label}
            href={m.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 font-medium ${active ? "bg-brand text-white" : "hover:bg-brand-soft"}`}
          >
            {I && <I className={`h-4 w-4 ${active ? "text-brand-lime" : "text-brand"}`} strokeWidth={1.8} />}
            {m.label}
          </Link>
        );
      })}
    </>
  );
}

function MenuWithParams(props: { menu: Props["menu"]; variant: "bar" | "drawer" }) {
  const params = useSearchParams();
  return <MenuLinks {...props} params={params} />;
}

function Menu2(props: { menu: Props["menu"]; variant: "bar" | "drawer" }) {
  return (
    <Suspense fallback={<MenuLinks {...props} params={null} />}>
      <MenuWithParams {...props} />
    </Suspense>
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

      <div className="container-x hidden items-center gap-4 pb-4 md:flex">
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
        <nav
          aria-label="প্রধান মেনু"
          className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto rounded-xl bg-white p-1 shadow-card ring-1 ring-gray-100"
        >
          <Menu2 menu={menu} variant="bar" />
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
              <Menu2 menu={menu} variant="drawer" />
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
