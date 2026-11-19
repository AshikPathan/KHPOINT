import "server-only";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { Banner } from "@/models/Banner";
import { DEMO_CATEGORIES } from "./seed";
import { DEMO_HERO, DEMO_PRODUCTS, DEMO_PROMOS } from "./demo-data";

export async function demoCounts() {
  const [products, banners] = await Promise.all([Product.countDocuments({ isDemo: true }), Banner.countDocuments({ isDemo: true })]);
  return { products, banners };
}

/** নমুনা ক্যাটাগরি, পণ্য ও ব্যানার যোগ করা — আগে থেকে থাকলে আবার যোগ হয় না */
export async function importDemo() {
  // ক্যাটাগরি না থাকলে তৈরি
  const existing = await Category.countDocuments();
  for (const [i, c] of DEMO_CATEGORIES.entries()) {
    await Category.updateOne({ slug: c.slug }, { $setOnInsert: { ...c, order: existing + i } }, { upsert: true });
  }
  const cats = await Category.find({ slug: { $in: DEMO_CATEGORIES.map((c) => c.slug) } }).select("slug").lean();
  const catId = new Map(cats.map((c) => [c.slug, c._id]));

  let added = 0;
  for (const p of DEMO_PRODUCTS) {
    if (await Product.exists({ slug: p.slug })) continue;
    await Product.create({
      name: p.name,
      slug: p.slug,
      headline: p.headline,
      shortDescription: p.shortDescription,
      description: p.description,
      benefits: p.benefits,
      specs: p.specs.map(([label, value]) => ({ label, value })),
      price: p.price,
      salePrice: p.salePrice ?? null,
      stock: p.stock,
      sizes: p.sizes ?? [],
      colors: p.colors ?? [],
      images: p.images.map((f) => ({ url: `/demo/${f}`, alt: p.name })),
      category: catId.get(p.category) ?? null,
      isFeatured: Boolean(p.featured),
      isActive: true,
      isDemo: true,
      seo: { title: "", description: "", keywords: "" },
    });
    added++;
  }

  let banners = 0;
  if (!(await Banner.exists({ isDemo: true, type: "hero" }))) {
    const { image, mobileImage, ...rest } = DEMO_HERO;
    await Banner.create({ ...rest, type: "hero", image: { url: image }, mobileImage: { url: mobileImage }, order: 0, isActive: true, isDemo: true });
    banners++;
  }
  if (!(await Banner.exists({ isDemo: true, type: "promo" }))) {
    for (const [i, b] of DEMO_PROMOS.entries()) {
      const { image, ...rest } = b;
      await Banner.create({ ...rest, type: "promo", image: { url: image }, order: i, isActive: true, isDemo: true });
      banners++;
    }
  }
  return { products: added, banners };
}

/** শুধু নমুনা পণ্য ও ব্যানার মুছে ফেলা (আপনার নিজের যোগ করা কিছু মুছবে না) */
export async function removeDemo() {
  const [p, b] = await Promise.all([Product.deleteMany({ isDemo: true }), Banner.deleteMany({ isDemo: true })]);
  return { products: p.deletedCount, banners: b.deletedCount };
}
