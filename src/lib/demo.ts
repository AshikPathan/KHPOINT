import "server-only";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { Banner } from "@/models/Banner";
import { DEMO_CATEGORIES } from "./seed";
import { DEMO_CATEGORY_IMAGES, DEMO_HEROES, DEMO_PRODUCTS, DEMO_PROMOS } from "./demo-data";

// আগের সংস্করণের আঁকা (SVG) নমুনা ছবি চেনার জন্য
const OLD_ART = /^\/demo\/[^/]+\.svg$/;

export async function demoCounts() {
  const [products, banners, outdatedProducts, outdatedBanners] = await Promise.all([
    Product.countDocuments({ isDemo: true }),
    Banner.countDocuments({ isDemo: true }),
    Product.countDocuments({ isDemo: true, "images.url": OLD_ART }),
    Banner.countDocuments({ isDemo: true, "image.url": OLD_ART }),
  ]);
  return { products, banners, outdated: outdatedProducts + outdatedBanners, total: DEMO_PRODUCTS.length };
}

/**
 * নমুনা ক্যাটাগরি, পণ্য ও ব্যানার যোগ করা।
 * আগে থেকে থাকলে আবার যোগ হয় না; আগের আঁকা ছবির নমুনাগুলো আসল ছবিতে আপডেট হয়।
 */
export async function importDemo() {
  const existing = await Category.countDocuments();
  for (const [i, c] of DEMO_CATEGORIES.entries()) {
    await Category.updateOne({ slug: c.slug }, { $setOnInsert: { ...c, order: existing + i } }, { upsert: true });
    const photo = DEMO_CATEGORY_IMAGES[c.slug];
    if (photo) await Category.updateOne({ slug: c.slug, $or: [{ "image.url": { $exists: false } }, { "image.url": "" }, { "image.url": null }] }, { $set: { image: { url: photo } } });
  }
  const cats = await Category.find({ slug: { $in: DEMO_CATEGORIES.map((c) => c.slug) } }).select("slug").lean();
  const catId = new Map(cats.map((c) => [c.slug, c._id]));

  // পুরোনো আঁকা ছবির যেসব নমুনা পণ্য নতুন তালিকায় নেই, সেগুলো সরানো
  const slugs = DEMO_PRODUCTS.map((p) => p.slug);
  const removed = await Product.deleteMany({ isDemo: true, slug: { $nin: slugs }, "images.url": OLD_ART });

  let added = 0;
  let updated = 0;
  for (const p of DEMO_PRODUCTS) {
    const images = p.images.map((f) => ({ url: `/demo/${f}`, alt: p.name }));
    const current = await Product.findOne({ slug: p.slug }).select("isDemo images").lean();
    if (current) {
      if (current.isDemo && current.images.some((i) => OLD_ART.test(i.url))) {
        await Product.updateOne({ _id: current._id }, { $set: { images, colors: p.colors ?? [], sizes: p.sizes ?? [] } });
        updated++;
      }
      continue;
    }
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
      images,
      category: catId.get(p.category) ?? null,
      isFeatured: Boolean(p.featured),
      isActive: true,
      isDemo: true,
      seo: { title: "", description: "", keywords: "" },
    });
    added++;
  }

  // আঁকা ছবির নমুনা ব্যানার সরিয়ে আসল ছবির ব্যানার বসানো
  await Banner.deleteMany({ isDemo: true, "image.url": OLD_ART });
  let banners = 0;
  if (!(await Banner.exists({ isDemo: true, type: "hero" }))) {
    for (const [i, h] of DEMO_HEROES.entries()) {
      const { image, mobileImage, ...rest } = h;
      await Banner.create({ ...rest, type: "hero", image: { url: image }, mobileImage: { url: mobileImage }, order: i, isActive: true, isDemo: true });
      banners++;
    }
  }
  if (!(await Banner.exists({ isDemo: true, type: "promo" }))) {
    for (const [i, b] of DEMO_PROMOS.entries()) {
      const { image, ...rest } = b;
      await Banner.create({ ...rest, type: "promo", image: { url: image }, order: i, isActive: true, isDemo: true });
      banners++;
    }
  }
  return { products: added, updated: updated + removed.deletedCount, banners };
}

/** শুধু নমুনা পণ্য ও ব্যানার মুছে ফেলা (আপনার নিজের যোগ করা কিছু মুছবে না) */
export async function removeDemo() {
  const [p, b] = await Promise.all([Product.deleteMany({ isDemo: true }), Banner.deleteMany({ isDemo: true })]);
  // নমুনার ছবি থাকা ক্যাটাগরির ছবি সরানো (ক্যাটাগরি নিজে থাকবে)
  await Category.updateMany({ "image.url": { $regex: "^/demo/" } }, { $unset: { image: 1 } });
  return { products: p.deletedCount, banners: b.deletedCount };
}
