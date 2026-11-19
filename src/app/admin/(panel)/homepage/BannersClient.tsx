"use client";
import { EntityManager } from "@/components/admin/EntityManager";
import { StatusPill } from "@/components/admin/ui";
import { bn, img } from "@/lib/format";
import type { BannerT } from "@/lib/types";
import type { FieldDef } from "@/components/admin/FormFields";

type Row = BannerT & Record<string, unknown>;

export function BannersClient({ items, type }: { items: Row[]; type: "hero" | "promo" }) {
  const hero = type === "hero";
  const fields: FieldDef[] = [
    { key: "image", label: hero ? "ব্যানারের ছবি (কম্পিউটারের জন্য)" : "ছবি", type: "image", hint: hero ? "সাইজ: ১৬০০×৬৫০ পিক্সেল বা কাছাকাছি। ছবির বাম পাশে লেখা বসবে, তাই পণ্যগুলো ডান পাশে রাখুন।" : "স্বচ্ছ ব্যাকগ্রাউন্ডের (PNG) পণ্যের ছবি সবচেয়ে ভালো দেখায়" },
    ...(hero ? [{ key: "mobileImage", label: "মোবাইলের জন্য আলাদা ছবি (ঐচ্ছিক)", type: "image", hint: "সাইজ: ৮০০×৯০০ পিক্সেল" } as FieldDef] : []),
    { key: "tag", label: hero ? "ছোট উপরের লেখা (ঐচ্ছিক)" : "ছোট উপরের লেখা", placeholder: hero ? "যেমন নতুন কালেকশন" : "যেমন নতুন এসেছে" },
    { key: "title", label: "শিরোনাম", required: true, placeholder: hero ? "প্রতিদিনকে করুন আরও সুন্দর" : "নতুন স্টাইল এসে গেছে" },
    ...(hero ? [{ key: "subtitle", label: "ছোট বিবরণ", type: "textarea", rows: 2 } as FieldDef] : []),
    { key: "buttonText", label: "বাটনের লেখা", placeholder: "এখনই কিনুন" },
    { key: "link", label: "বাটনে চাপলে কোথায় যাবে", placeholder: "/shop বা /category/fashion" },
    { key: "bgColor", label: "ব্যাকগ্রাউন্ড রং", type: "color" },
    { key: "order", label: "ক্রম", type: "number" },
    { key: "isActive", label: "চালু", type: "toggle" },
  ];
  return (
    <EntityManager<Row>
      title=""
      hideHeader
      endpoint="/api/admin/banners"
      items={items}
      noun="ব্যানার"
      fields={fields}
      newLabel={hero ? "নতুন ব্যানার" : "নতুন প্রচার ব্যানার"}
      emptyText={hero ? "কোনো ব্যানার নেই — হোমপেজে ডিফল্ট ব্যানার দেখাচ্ছে (লেখা বদলাতে 'অন্যান্য লেখা' দেখুন)" : "কোনো প্রচার ব্যানার নেই — হোমপেজে এই অংশটি লুকানো আছে। সর্বোচ্চ ৩টি দেখাবে।"}
      wide
      defaults={{ type, tag: "", title: "", subtitle: "", buttonText: "এখনই কিনুন", link: "/shop", image: null, mobileImage: null, bgColor: hero ? "#EFE9DD" : ["#E4E9D6", "#F3E6D8", "#DCE8F2"][items.length % 3], order: items.length, isActive: true }}
      columns={[
        {
          label: "ব্যানার",
          render: (b) => (
            <span className="flex items-center gap-3">
              <span className="flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg" style={{ backgroundColor: b.bgColor }}>
                {b.image?.url && <img src={img(b.image.url, 200)} alt="" className="h-full w-full object-cover" />}
              </span>
              <span className="font-medium">{b.title}<span className="block text-xs text-gray-500">{b.link}</span></span>
            </span>
          ),
        },
        { label: "ক্রম", render: (b) => bn(b.order) },
        { label: "অবস্থা", render: (b) => <StatusPill active={b.isActive} /> },
      ]}
    />
  );
}
