import type { Metadata } from "next";
import { getCategories, getListingProducts } from "@/lib/queries";
import { ListingClient } from "@/components/store/ListingClient";

// আগে থেকে তৈরি থাকে; সাজানো/খোঁজা/পাতা ব্রাউজারেই হয়
export const metadata: Metadata = { title: "সব পণ্য", alternates: { canonical: "/shop" } };

export default async function ShopPage() {
  const [products, categories] = await Promise.all([getListingProducts(), getCategories()]);
  return <ListingClient title="সব পণ্য" products={products} categories={categories} basePath="/shop" />;
}
