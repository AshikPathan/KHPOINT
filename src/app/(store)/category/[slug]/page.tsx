import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategories, getListingProducts } from "@/lib/queries";
import { ListingClient } from "@/components/store/ListingClient";

type P = Promise<{ slug: string }>;

// সব ক্যাটাগরির পেজ আগে থেকে তৈরি থাকে, তাই ক্লিক করার সাথে সাথে খোলে
export const revalidate = 3600;
export async function generateStaticParams() {
  const cats = await getCategories();
  return cats.map((c) => ({ slug: c.slug }));
}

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

export default async function CategoryPage({ params }: { params: P }) {
  const { slug } = await params;
  const { all, cat } = await find(slug);
  if (!cat) notFound();
  const products = await getListingProducts(cat._id);
  return <ListingClient title={cat.name} products={products} categories={all} activeSlug={cat.slug} basePath={`/category/${cat.slug}`} />;
}
