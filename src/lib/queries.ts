import "server-only";
import { cache } from "react";
import { dbConnect, plain } from "./db";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { Banner } from "@/models/Banner";
import { Testimonial } from "@/models/Testimonial";
import { Page } from "@/models/Page";
import "@/models/Category";
import { cached } from "./cache";
import type { BannerT, CategoryT, PageT, ProductT } from "./types";
import type { TestimonialT } from "./types";

export const getCategories = cache(
  cached(
    async (): Promise<CategoryT[]> => {
      await dbConnect();
      return plain(await Category.find({ isActive: true }).sort({ order: 1, name: 1 }).lean());
    },
    "categories",
    []
  )
);

export const getFeaturedProducts = cached(
  async (limit: number = 12): Promise<ProductT[]> => {
    await dbConnect();
    let list = await Product.find({ isActive: true, isFeatured: true }).sort({ updatedAt: -1 }).limit(limit).lean();
    if (list.length === 0) list = await Product.find({ isActive: true }).sort({ createdAt: -1 }).limit(limit).lean();
    return plain(list);
  },
  "featured",
  []
);

export const getBanners = cached(
  async (type: "hero" | "promo"): Promise<BannerT[]> => {
    await dbConnect();
    return plain(await Banner.find({ type, isActive: true }).sort({ order: 1, createdAt: 1 }).limit(type === "promo" ? 3 : 10).lean());
  },
  "banners",
  []
);

export const getTestimonials = cached(
  async (): Promise<TestimonialT[]> => {
    await dbConnect();
    return plain(await Testimonial.find({ isActive: true }).sort({ order: 1, createdAt: -1 }).limit(20).lean());
  },
  "testimonials",
  []
);

export const getProductBySlug = cache(
  cached(
    async (slug: string): Promise<ProductT | null> => {
      await dbConnect();
      const p = await Product.findOne({ slug, isActive: true }).populate("category", "name slug").lean();
      return p ? plain<ProductT>(p) : null;
    },
    "product",
    null
  )
);

export const getRelatedProducts = cached(
  async (categoryId: string, excludeId: string): Promise<ProductT[]> => {
    await dbConnect();
    return plain(await Product.find({ category: categoryId, isActive: true, _id: { $ne: excludeId } }).sort({ soldCount: -1 }).limit(8).lean());
  },
  "related",
  []
);

export const getPageBySlug = cache(
  cached(
    async (slug: string): Promise<PageT | null> => {
      await dbConnect();
      const p = await Page.findOne({ slug, isActive: true }).lean();
      return p ? plain<PageT>(p) : null;
    },
    "page",
    null
  )
);

/** তালিকার জন্য হালকা পণ্যের তথ্য (শুধু কার্ডে যা লাগে) — শপ ও ক্যাটাগরি পেজ আগে থেকে তৈরি রাখতে */
export const getListingProducts = cached(
  async (categoryId?: string): Promise<ProductT[]> => {
    await dbConnect();
    const filter: Record<string, unknown> = { isActive: true };
    if (categoryId) filter.category = categoryId;
    const list = await Product.find(filter)
      .select({ name: 1, slug: 1, price: 1, salePrice: 1, images: { $slice: 1 }, stock: 1, sizes: 1, colors: 1, soldCount: 1, createdAt: 1, isActive: 1, isFeatured: 1 })
      .sort({ createdAt: -1 })
      .limit(600)
      .lean();
    return plain(list);
  },
  "listing",
  []
);

/** সব পণ্যের slug — পণ্যের পেজ আগে থেকে তৈরি রাখতে */
export const getAllProductSlugs = cached(
  async (): Promise<string[]> => {
    await dbConnect();
    const list = await Product.find({ isActive: true }).select("slug").sort({ createdAt: -1 }).limit(1000).lean();
    return list.map((p) => p.slug);
  },
  "product-slugs",
  []
);
