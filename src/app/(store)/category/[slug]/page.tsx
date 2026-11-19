import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findProducts } from "@/lib/catalog";
import { getCategories } from "@/lib/queries";
import { Listing } from "@/components/store/Listing";

type P = Promise<{ slug: string }>;
type SP = Promise<{ sort?: string; page?: string }>;

async function find(slug: string) {
  const all = await getCategories();
  return { all, cat: all.find((c) => c.slug === decodeURIComponent(slug)) };
}

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const { cat } = await find((await params).slug);
  if (!cat) return {};
  return {
    title: cat.seo?.title || cat.name,
    description: cat.seo?.description || cat.description || `${cat.name} ক্যাটাগরির সব পণ্য`,
    alternates: { canonical: `/category/${cat.slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: { params: P; searchParams: SP }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const { all, cat } = await find(slug);
  if (!cat) notFound();
  const res = await findProducts({ categoryId: cat._id, sort: sp.sort, page: Number(sp.page) || 1 });
  const href = (p: number) => {
    const u = new URLSearchParams();
    if (sp.sort) u.set("sort", sp.sort);
    if (p > 1) u.set("page", String(p));
    const s = u.toString();
    return `/category/${cat.slug}${s ? `?${s}` : ""}`;
  };
  return <Listing title={cat.name} {...res} products={res.items} categories={all} activeSlug={cat.slug} pageHref={href} />;
}
