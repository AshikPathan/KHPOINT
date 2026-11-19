import "server-only";
import { Product } from "@/models/Product";

type Item = { product?: unknown; quantity?: number | null };

export async function restoreStock(items: Item[]) {
  await Promise.all(
    items
      .filter((i) => i.product)
      .map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity ?? 0, soldCount: -(i.quantity ?? 0) } }))
  );
}

export async function takeStock(items: Item[]) {
  await Promise.all(
    items
      .filter((i) => i.product)
      .map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: -(i.quantity ?? 0), soldCount: i.quantity ?? 0 } }))
  );
}
