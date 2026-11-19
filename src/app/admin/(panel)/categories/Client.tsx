"use client";
import { EntityManager } from "@/components/admin/EntityManager";
import { StatusPill } from "@/components/admin/ui";
import { Icon } from "@/lib/icons";
import { bn, img } from "@/lib/format";
import type { CategoryT } from "@/lib/types";

type Row = CategoryT & { count: number } & Record<string, unknown>;

export function CategoriesClient({ items }: { items: Row[] }) {
  return (
    <EntityManager<Row>
      title="ক্যাটাগরি"
      subtitle="হোমপেজের গোল আইকনগুলো এখান থেকে আসে"
      endpoint="/api/admin/categories"
      items={items}
      noun="ক্যাটাগরি"
      newLabel="নতুন ক্যাটাগরি"
      emptyText="কোনো ক্যাটাগরি নেই"
      defaults={{ name: "", slug: "", description: "", icon: "ShoppingBag", image: null, bgColor: "#E6EFE8", order: items.length, isActive: true, showOnHome: true, seo: { title: "", description: "" } }}
      wide
      fields={[
        { key: "name", label: "ক্যাটাগরির নাম", required: true },
        { key: "order", label: "ক্রম (ছোট সংখ্যা আগে দেখাবে)", type: "number" },
        { key: "icon", label: "আইকন", type: "icon", hint: "ছবি না দিলে এই আইকন দেখাবে" },
        { key: "bgColor", label: "আইকনের পেছনের রং", type: "color" },
        { key: "image", label: "ছবি (ঐচ্ছিক)", type: "image", aspect: "aspect-square max-w-[160px]" },
        { key: "description", label: "বিবরণ", type: "textarea", rows: 2 },
        { key: "isActive", label: "চালু", type: "toggle" },
        { key: "showOnHome", label: "হোমপেজে দেখাও", type: "toggle" },
        { key: "slug", label: "লিংক (slug)", hint: "খালি রাখলে নাম থেকে তৈরি হবে। ইংরেজিতে দিলে ভালো, যেমন fashion", full: true },
        { key: "seo.title", label: "SEO টাইটেল" },
        { key: "seo.description", label: "SEO বিবরণ" },
      ]}
      columns={[
        {
          label: "ক্যাটাগরি",
          render: (c) => (
            <span className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full" style={{ backgroundColor: c.bgColor }}>
                {c.image?.url ? <img src={img(c.image.url, 80)} alt="" className="h-full w-full object-cover" /> : <Icon name={c.icon} className="h-5 w-5" />}
              </span>
              <span className="font-medium">{c.name}<span className="block text-xs text-gray-500">/{c.slug}</span></span>
            </span>
          ),
        },
        { label: "পণ্য", render: (c) => bn(c.count) },
        { label: "ক্রম", render: (c) => bn(c.order) },
        { label: "অবস্থা", render: (c) => <StatusPill active={c.isActive} /> },
      ]}
    />
  );
}
