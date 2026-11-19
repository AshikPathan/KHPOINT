import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { cache } from "react";
import { dbConnect, plain } from "@/lib/db";
import { Product } from "@/models/Product";
import "@/models/Category";
import type { ProductT } from "@/lib/types";
import { ProductDetail } from "@/components/store/ProductDetail";
import { ProductGrid } from "@/components/store/ProductGrid";
import { finalPrice, img } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import { getSettings } from "@/lib/settings";

type P = Promise<{ slug: string }>;

const getProduct = cache(async (slug: string) => {
  await dbConnect();
  const p = await Product.findOne({ slug: decodeURIComponent(slug), isActive: true }).populate("category", "name slug").lean();
  return p ? plain<ProductT>(p) : null;
});

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  const desc = p.seo?.description || p.shortDescription || p.description?.slice(0, 160);
  const images = p.images[0]?.url ? [img(p.images[0].url, 1200)] : undefined;
  return {
    title: p.seo?.title || p.name,
    description: desc,
    keywords: p.seo?.keywords,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { title: p.seo?.title || p.name, description: desc, images },
  };
}

export default async function ProductPage({ params }: { params: P }) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const cat = typeof p.category === "object" && p.category ? p.category : null;
  const [related, s] = await Promise.all([
    cat
      ? Product.find({ category: cat._id, isActive: true, _id: { $ne: p._id } }).sort({ soldCount: -1 }).limit(8).lean()
      : Promise.resolve([]),
    getSettings(),
  ]);

  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.seo?.description || p.shortDescription || p.description,
    image: p.images.map((i) => img(i.url, 1200)),
    sku: p.sku || undefined,
    brand: { "@type": "Brand", name: s.siteName },
    offers: {
      "@type": "Offer",
      url: `${siteUrl()}/product/${p.slug}`,
      priceCurrency: "BDT",
      price: finalPrice(p),
      availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="container-x py-6 md:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <nav className="mb-4 flex flex-wrap gap-1.5 text-sm text-gray-500">
        <Link href="/" className="hover:text-brand">হোম</Link> /
        {cat && (
          <>
            <Link href={`/category/${cat.slug}`} className="hover:text-brand">{cat.name}</Link> /
          </>
        )}
        <span className="text-gray-800">{p.name}</span>
      </nav>
      <ProductDetail p={p} />
      {p.description && (
        <section className="mt-6 rounded-2xl bg-white p-5 shadow-card md:p-8">
          <h2 className="mb-3 font-serif text-xl font-bold">পণ্যের বিবরণ</h2>
          <div className="whitespace-pre-line leading-relaxed text-gray-700">{p.description}</div>
        </section>
      )}
      {related.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-4 font-serif text-xl font-bold">একই রকম আরও পণ্য</h2>
          <ProductGrid products={plain<ProductT[]>(related)} />
        </section>
      )}
    </div>
  );
}
