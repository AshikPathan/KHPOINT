import type { Metadata } from "next";
import { findProducts } from "@/lib/catalog";
import { getCategories } from "@/lib/queries";
import { Listing } from "@/components/store/Listing";
import { SORTS } from "@/lib/sorts";

type SP = Promise<{ q?: string; sort?: string; page?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const { q } = await searchParams;
  return { title: q ? `"${q}" খোঁজার ফলাফল` : "সব পণ্য", alternates: { canonical: "/shop" } };
}

export default async function ShopPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const [res, categories] = await Promise.all([
    findProducts({ q: sp.q?.slice(0, 100), sort: sp.sort, page: Number(sp.page) || 1 }),
    getCategories(),
  ]);
  const title = sp.q ? `"${sp.q}" খোঁজার ফলাফল` : sp.sort && sp.sort !== "new" && SORTS[sp.sort] ? SORTS[sp.sort] : "সব পণ্য";
  const href = (p: number) => {
    const u = new URLSearchParams();
    if (sp.q) u.set("q", sp.q);
    if (sp.sort) u.set("sort", sp.sort);
    if (p > 1) u.set("page", String(p));
    const s = u.toString();
    return `/shop${s ? `?${s}` : ""}`;
  };
  return <Listing title={title} {...res} products={res.items} categories={categories} pageHref={href} />;
}
