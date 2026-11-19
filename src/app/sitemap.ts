import type { MetadataRoute } from "next";
import { dbConnect } from "@/lib/db";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";
import { Page } from "@/models/Page";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

// নতুন পণ্য যোগ করলে sitemap নিজে থেকে আপডেট হয়
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const fixed: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/shop`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/categories`, changeFrequency: "weekly", priority: 0.6 },
  ];
  try {
    await dbConnect();
    const [products, cats, pages] = await Promise.all([
      Product.find({ isActive: true }).select("slug updatedAt").lean(),
      Category.find({ isActive: true }).select("slug updatedAt").lean(),
      Page.find({ isActive: true }).select("slug updatedAt").lean(),
    ]);
    return [
      ...fixed,
      ...cats.map((c) => ({ url: `${base}/category/${encodeURIComponent(c.slug)}`, lastModified: c.updatedAt, priority: 0.8 })),
      ...products.map((p) => ({ url: `${base}/product/${encodeURIComponent(p.slug)}`, lastModified: p.updatedAt, priority: 0.7 })),
      ...pages.map((p) => ({ url: `${base}/page/${encodeURIComponent(p.slug)}`, lastModified: p.updatedAt, priority: 0.3 })),
    ];
  } catch {
    return fixed;
  }
}
