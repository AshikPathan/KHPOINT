import { requirePageAdmin } from "@/lib/auth";
import { Category } from "@/models/Category";
import { plain } from "@/lib/db";
import { ProductForm } from "@/components/admin/ProductForm";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "নতুন পণ্য" };

export default async function NewProduct() {
  await requirePageAdmin("products");
  const cats = plain<{ _id: string; name: string }[]>(await Category.find().sort({ order: 1 }).select("name").lean());
  return (
    <div>
      <PageHeader title="নতুন পণ্য যোগ করুন" />
      <ProductForm categories={cats} />
    </div>
  );
}
