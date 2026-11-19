"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Save, Trash } from "lucide-react";
import { api } from "./api";
import { Field, MultiImageUpload, Spinner, StringList, Toggle } from "./ui";
import { useToast } from "@/components/Toast";
import type { ProductT } from "@/lib/types";
import { discountPercent, bn } from "@/lib/format";

type Form = {
  name: string; slug: string; headline: string; shortDescription: string; description: string;
  benefits: string[]; specs: { label: string; value: string }[];
  price: number | ""; salePrice: number | ""; images: { url: string; publicId?: string; alt?: string }[];
  category: string; sku: string; stock: number | ""; sizes: string[]; colors: string[];
  isActive: boolean; isFeatured: boolean; seo: { title: string; description: string; keywords: string };
};

export function ProductForm({ product, categories }: { product?: ProductT; categories: { _id: string; name: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState<Form>({
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    headline: product?.headline ?? "",
    benefits: product?.benefits ?? [],
    specs: product?.specs ?? [],
    shortDescription: product?.shortDescription ?? "",
    description: product?.description ?? "",
    price: product?.price ?? "",
    salePrice: product?.salePrice ?? "",
    images: (product?.images ?? []).map((i) => ({ url: i.url ?? "", publicId: i.publicId, alt: i.alt })),
    category: typeof product?.category === "string" ? product.category : product?.category?._id ?? "",
    sku: product?.sku ?? "",
    stock: product?.stock ?? 0,
    sizes: product?.sizes ?? [],
    colors: product?.colors ?? [],
    isActive: product?.isActive ?? true,
    isFeatured: product?.isFeatured ?? false,
    seo: { title: product?.seo?.title ?? "", description: product?.seo?.description ?? "", keywords: product?.seo?.keywords ?? "" },
  });
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));
  const off = discountPercent(Number(f.price) || 0, Number(f.salePrice) || 0);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        ...f,
        price: Number(f.price) || 0,
        salePrice: f.salePrice === "" ? null : Number(f.salePrice),
        stock: Number(f.stock) || 0,
        category: f.category || null,
        images: f.images.map((i) => ({ ...i, alt: i.alt || f.name })),
      };
      if (product) await api(`/api/admin/products/${product._id}`, "PATCH", payload);
      else await api("/api/admin/products", "POST", payload);
      toast("পণ্য সংরক্ষণ হয়েছে");
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      toast((err as Error).message, true);
      setBusy(false);
    }
  }

  async function remove() {
    if (!product || !confirm(`"${product.name}" ডিলিট করবেন? এর ছবিগুলোও মুছে যাবে।`)) return;
    try {
      await api(`/api/admin/products/${product._id}`, "DELETE");
      toast("পণ্য ডিলিট হয়েছে");
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      toast((err as Error).message, true);
    }
  }

  return (
    <form onSubmit={save} className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <section className="card space-y-4 p-5">
          <h2 className="font-semibold">মূল তথ্য</h2>
          <Field label="পণ্যের নাম (টাইটেল) *"><input className="input" required value={f.name} onChange={(e) => set("name", e.target.value)} /></Field>
          <Field label="হেডলাইন" hint="নামের নিচে বড় করে দেখাবে — পণ্যের মূল আকর্ষণ এক লাইনে, যেমন: সারাদিনের চার্জে নিরবচ্ছিন্ন গান"><input className="input" value={f.headline} onChange={(e) => set("headline", e.target.value)} /></Field>
          <Field label="ছোট বিবরণ" hint="পণ্যের নামের নিচে দেখাবে"><textarea className="input" rows={2} value={f.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} /></Field>
          <Field label="বিস্তারিত বিবরণ"><textarea className="input" rows={8} value={f.description} onChange={(e) => set("description", e.target.value)} /></Field>
        </section>

        <section className="card p-5">
          <h2 className="mb-1 font-semibold">উপকারিতা / মূল সুবিধা</h2>
          <p className="mb-3 text-xs text-gray-500">প্রতিটা লাইনে একটা সুবিধা লিখুন। পণ্যের পেজে টিক চিহ্নসহ দেখাবে।</p>
          <StringList value={f.benefits} onChange={(v) => set("benefits", v)} placeholder="যেমন: ৩০ ঘণ্টা ব্যাটারি ব্যাকআপ" />
        </section>

        <section className="card p-5">
          <h2 className="mb-1 font-semibold">স্পেসিফিকেশন</h2>
          <p className="mb-3 text-xs text-gray-500">পণ্যের তথ্য টেবিল আকারে দেখাবে, যেমন: উপাদান — ১০০% কটন</p>
          <div className="space-y-2">
            {f.specs.map((sp, i) => (
              <div key={i} className="grid grid-cols-[1fr_1.6fr_auto] gap-2">
                <input className="input" placeholder="বিষয় (যেমন উপাদান)" value={sp.label} onChange={(e) => set("specs", f.specs.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} />
                <input className="input" placeholder="তথ্য (যেমন ১০০% কটন)" value={sp.value} onChange={(e) => set("specs", f.specs.map((x, k) => (k === i ? { ...x, value: e.target.value } : x)))} />
                <button type="button" className="btn-outline px-3" onClick={() => set("specs", f.specs.filter((_, k) => k !== i))} aria-label="সরান"><Trash className="h-4 w-4" /></button>
              </div>
            ))}
            <button type="button" className="btn-outline" onClick={() => set("specs", [...f.specs, { label: "", value: "" }])}><Plus className="h-4 w-4" /> যোগ করুন</button>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="mb-4 font-semibold">ছবি</h2>
          <MultiImageUpload value={f.images} onChange={(v) => set("images", v)} />
        </section>

        <section className="card grid gap-4 p-5 sm:grid-cols-3">
          <h2 className="font-semibold sm:col-span-3">দাম ও স্টক</h2>
          <Field label="দাম (৳) *"><input className="input" type="number" min={0} required value={f.price} onChange={(e) => set("price", e.target.value === "" ? "" : Number(e.target.value))} /></Field>
          <Field label="ছাড়ের দাম (৳)" hint={off > 0 ? `${bn(off)}% ছাড় দেখাবে` : "খালি রাখলে ছাড় নেই"}>
            <input className="input" type="number" min={0} value={f.salePrice} onChange={(e) => set("salePrice", e.target.value === "" ? "" : Number(e.target.value))} />
          </Field>
          <Field label="স্টক (কয়টি আছে) *"><input className="input" type="number" min={0} required value={f.stock} onChange={(e) => set("stock", e.target.value === "" ? "" : Number(e.target.value))} /></Field>
          <Field label="SKU / পণ্য কোড"><input className="input" value={f.sku} onChange={(e) => set("sku", e.target.value)} /></Field>
        </section>

        <section className="card grid gap-6 p-5 sm:grid-cols-2">
          <div>
            <h2 className="mb-1 font-semibold">সাইজ</h2>
            <p className="mb-3 text-xs text-gray-500">যেমন: S, M, L, XL বা 40, 41, 42। না লাগলে খালি রাখুন।</p>
            <StringList value={f.sizes} onChange={(v) => set("sizes", v)} placeholder="সাইজ" />
          </div>
          <div>
            <h2 className="mb-1 font-semibold">রং</h2>
            <p className="mb-3 text-xs text-gray-500">যেমন: লাল, কালো, সাদা। না লাগলে খালি রাখুন।</p>
            <StringList value={f.colors} onChange={(v) => set("colors", v)} placeholder="রং" />
          </div>
        </section>

        <section className="card space-y-4 p-5">
          <div>
            <h2 className="font-semibold">SEO (Google-এর জন্য)</h2>
            <p className="mt-1 text-xs text-gray-500">খালি রাখলে পণ্যের নাম ও বিবরণ থেকে নিজে থেকে বসে যাবে।</p>
          </div>
          <Field label="পেজের লিংক (slug)" hint={`লিংক হবে: /product/${f.slug || "পণ্যের-নাম"} — ইংরেজিতে দিলে ভালো, যেমন cotton-panjabi`}>
            <input className="input" value={f.slug} onChange={(e) => set("slug", e.target.value)} placeholder="নিজে থেকে তৈরি হবে" />
          </Field>
          <Field label="SEO টাইটেল" hint={`${bn(f.seo.title.length)}/৬০ অক্ষর`}><input className="input" value={f.seo.title} onChange={(e) => set("seo", { ...f.seo, title: e.target.value })} /></Field>
          <Field label="SEO বিবরণ" hint={`${bn(f.seo.description.length)}/১৬০ অক্ষর`}><textarea className="input" rows={2} value={f.seo.description} onChange={(e) => set("seo", { ...f.seo, description: e.target.value })} /></Field>
          <Field label="কীওয়ার্ড" hint="কমা দিয়ে আলাদা করুন"><input className="input" value={f.seo.keywords} onChange={(e) => set("seo", { ...f.seo, keywords: e.target.value })} /></Field>
        </section>
      </div>

      <div className="space-y-6">
        <section className="card space-y-4 p-5 xl:sticky xl:top-6">
          <h2 className="font-semibold">প্রকাশ</h2>
          <Toggle checked={f.isActive} onChange={(v) => set("isActive", v)} label="সাইটে দেখাবে (চালু)" />
          <Toggle checked={f.isFeatured} onChange={(v) => set("isFeatured", v)} label="হোমপেজে দেখাও (আপনার জন্য বাছাই করা)" />
          <Field label="ক্যাটাগরি">
            <select className="input" value={f.category} onChange={(e) => set("category", e.target.value)}>
              <option value="">— ক্যাটাগরি নেই —</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </Field>
          <button className="btn-primary h-11 w-full" disabled={busy}>{busy ? <Spinner /> : <Save className="h-4 w-4" />} সংরক্ষণ করুন</button>
          {product && (
            <button type="button" onClick={remove} className="btn w-full text-red-600 hover:bg-red-50"><Trash className="h-4 w-4" /> পণ্য ডিলিট করুন</button>
          )}
        </section>
      </div>
    </form>
  );
}
