import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requirePageAdmin } from "@/lib/auth";
import { isObjectId } from "@/lib/api";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { plain } from "@/lib/db";
import type { ProductT } from "@/lib/types";
import { ProductForm } from "@/components/admin/ProductForm";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "পণ্য এডিট" };

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requirePageAdmin("products");
  const { id } = await params;
  if (!isObjectId(id)) notFound();
  const [p, cats] = await Promise.all([Product.findById(id).lean(), Category.find().sort({ order: 1 }).select("name").lean()]);
  if (!p) notFound();
  return (
    <div>
      <PageHeader title="পণ্য এডিট করুন" subtitle={p.name}>
        <Link href={`/product/${p.slug}`} target="_blank" className="btn-outline"><ExternalLink className="h-4 w-4" /> সাইটে দেখুন</Link>
      </PageHeader>
      <ProductForm product={plain<ProductT>(p)} categories={plain(cats)} />
    </div>
  );
}
