import { requirePageAdmin } from "@/lib/auth";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { plain } from "@/lib/db";
import { CategoriesClient } from "./Client";

export const metadata = { title: "ক্যাটাগরি" };

export default async function CategoriesPage() {
  await requirePageAdmin("categories");
  const [cats, counts] = await Promise.all([
    Category.find().sort({ order: 1, name: 1 }).lean(),
    Product.aggregate([{ $group: { _id: "$category", n: { $sum: 1 } } }]),
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  return <CategoriesClient items={plain(cats.map((c) => ({ ...c, count: map[String(c._id)] ?? 0 })))} />;
}
