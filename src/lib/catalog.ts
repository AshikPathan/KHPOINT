import "server-only";
import { Types, type FilterQuery } from "mongoose";
import { dbConnect, plain } from "./db";
import { Product } from "@/models/Product";
import type { ProductT } from "./types";
import { cached } from "./cache";


export const PAGE_SIZE = 20;

type FindOpts = { q?: string; sort?: string; categoryId?: string; page?: number };

async function findProductsRaw(opts: FindOpts) {
  await dbConnect();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const filter: FilterQuery<any> = { isActive: true };
  if (opts.categoryId) filter.category = new Types.ObjectId(opts.categoryId);
  if (opts.q) {
    const rx = new RegExp(opts.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ name: rx }, { shortDescription: rx }, { sku: rx }];
  }
  if (opts.sort === "offer") filter.salePrice = { $gt: 0 };
  const sortMap: Record<string, Record<string, 1 | -1>> = {
    new: { createdAt: -1 },
    popular: { soldCount: -1, createdAt: -1 },
    offer: { updatedAt: -1 },
    "price-asc": { effectivePrice: 1 },
    "price-desc": { effectivePrice: -1 },
  };
  const sort = sortMap[opts.sort ?? "new"] ?? sortMap.new;
  const page = Math.max(1, opts.page ?? 1);
  const [items, total] = await Promise.all([
    Product.aggregate([
      { $match: filter },
      { $addFields: { effectivePrice: { $cond: [{ $gt: ["$salePrice", 0] }, "$salePrice", "$price"] } } },
      { $sort: sort },
      { $skip: (page - 1) * PAGE_SIZE },
      { $limit: PAGE_SIZE },
    ]),
    Product.countDocuments(filter),
  ]);
  return { items: plain<ProductT[]>(items), total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

/** খোঁজা/সাজানোর ফলাফল ক্যাশে রাখা (৫ মিনিট, বা অ্যাডমিন থেকে কিছু বদলালে নতুন) */
export const findProducts = cached(findProductsRaw, "find-products", { items: [] as ProductT[], total: 0, page: 1, pages: 1 }, 300);
