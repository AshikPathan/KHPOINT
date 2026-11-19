import Link from "next/link";
import type { FilterQuery } from "mongoose";
import { ImageOff, Plus, Star } from "lucide-react";
import { requirePageAdmin } from "@/lib/auth";
import { isObjectId } from "@/lib/api";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";
import { bn, img, taka } from "@/lib/format";
import { Empty, PageHeader, StatusPill } from "@/components/admin/ui";

const PER = 30;
type SP = Promise<{ q?: string; category?: string; stock?: string; page?: string }>;

export const metadata = { title: "পণ্য" };

export default async function ProductsPage({ searchParams }: { searchParams: SP }) {
  await requirePageAdmin("products");
  const sp = await searchParams;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const filter: FilterQuery<any> = {};
  if (sp.q) filter.$or = [{ name: new RegExp(sp.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") }, { sku: sp.q }];
  if (sp.category && isObjectId(sp.category)) filter.category = sp.category;
  if (sp.stock === "out") filter.stock = 0;
  if (sp.stock === "low") filter.stock = { $gt: 0, $lte: 5 };
  const page = Math.max(1, Number(sp.page) || 1);
  const [products, total, cats] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip((page - 1) * PER).limit(PER).populate("category", "name").lean(),
    Product.countDocuments(filter),
    Category.find().sort({ order: 1 }).select("name").lean(),
  ]);
  const pages = Math.ceil(total / PER);

  return (
    <div>
      <PageHeader title="পণ্য" subtitle={`মোট ${bn(total)}টি পণ্য`}>
        <Link href="/admin/products/new" className="btn-primary"><Plus className="h-4 w-4" /> নতুন পণ্য</Link>
      </PageHeader>
      <form className="card mb-4 grid gap-3 p-4 sm:grid-cols-[1fr_200px_160px_auto]">
        <input name="q" defaultValue={sp.q} className="input" placeholder="নাম বা SKU দিয়ে খুঁজুন" />
        <select name="category" defaultValue={sp.category ?? ""} className="input">
          <option value="">সব ক্যাটাগরি</option>
          {cats.map((c) => <option key={String(c._id)} value={String(c._id)}>{c.name}</option>)}
        </select>
        <select name="stock" defaultValue={sp.stock ?? ""} className="input">
          <option value="">সব স্টক</option>
          <option value="low">স্টক কম</option>
          <option value="out">স্টক শেষ</option>
        </select>
        <button className="btn-primary">খুঁজুন</button>
      </form>
      {products.length === 0 ? (
        <Empty text="কোনো পণ্য পাওয়া যায়নি। 'নতুন পণ্য' বাটনে চাপ দিয়ে পণ্য যোগ করুন।" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500">
              <tr><th className="px-4 py-3">পণ্য</th><th className="px-4 py-3">ক্যাটাগরি</th><th className="px-4 py-3">দাম</th><th className="px-4 py-3">স্টক</th><th className="px-4 py-3">বিক্রি</th><th className="px-4 py-3">অবস্থা</th></tr>
            </thead>
            <tbody className="divide-y">
              {products.map((p) => (
                <tr key={String(p._id)} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <Link href={`/admin/products/${p._id}`} className="flex items-center gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                        {p.images[0]?.url ? <img src={img(p.images[0].url, 100)} alt="" className="h-full w-full object-cover" /> : <ImageOff className="h-5 w-5 text-gray-300" />}
                      </span>
                      <span className="font-medium hover:text-brand">
                        {p.name}
                        {p.isFeatured && <Star className="ml-1 inline h-3.5 w-3.5 fill-amber-400 text-amber-400" />}
                        {p.isDemo && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">নমুনা</span>}
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{(p.category as unknown as { name?: string })?.name ?? "—"}</td>
                  <td className="px-4 py-3">
                    {p.salePrice ? (<><b>{taka(p.salePrice)}</b> <span className="text-xs text-gray-400 line-through">{taka(p.price)}</span></>) : <b>{taka(p.price)}</b>}
                  </td>
                  <td className="px-4 py-3"><span className={p.stock === 0 ? "font-semibold text-red-600" : p.stock <= 5 ? "font-semibold text-amber-600" : ""}>{bn(p.stock)}</span></td>
                  <td className="px-4 py-3">{bn(p.soldCount)}</td>
                  <td className="px-4 py-3"><StatusPill active={p.isActive} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => {
            const u = new URLSearchParams(Object.entries({ ...sp, page: String(n) }).filter(([, v]) => v) as [string, string][]);
            return <Link key={n} href={`/admin/products?${u}`} className={`rounded-lg px-3 py-1.5 text-sm ${n === page ? "bg-brand text-white" : "bg-white"}`}>{bn(n)}</Link>;
          })}
        </div>
      )}
    </div>
  );
}
