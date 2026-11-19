import "server-only";
import { cache } from "react";
import { dbConnect, plain } from "./db";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { Banner } from "@/models/Banner";
import { Testimonial } from "@/models/Testimonial";
import type { BannerT, CategoryT, ProductT, TestimonialT } from "./types";

export const getCategories = cache(async (): Promise<CategoryT[]> => {
  await dbConnect();
  return plain(await Category.find({ isActive: true }).sort({ order: 1, name: 1 }).lean());
});

export async function getFeaturedProducts(limit = 12): Promise<ProductT[]> {
  await dbConnect();
  let list = await Product.find({ isActive: true, isFeatured: true }).sort({ updatedAt: -1 }).limit(limit).lean();
  if (list.length === 0) list = await Product.find({ isActive: true }).sort({ createdAt: -1 }).limit(limit).lean();
  return plain(list);
}

export async function getBanners(type: "hero" | "promo"): Promise<BannerT[]> {
  await dbConnect();
  return plain(await Banner.find({ type, isActive: true }).sort({ order: 1, createdAt: 1 }).limit(type === "promo" ? 3 : 10).lean());
}

export async function getTestimonials(): Promise<TestimonialT[]> {
  await dbConnect();
  return plain(await Testimonial.find({ isActive: true }).sort({ order: 1, createdAt: -1 }).limit(20).lean());
}
