"use client";
import { EntityManager } from "@/components/admin/EntityManager";
import { StatusPill } from "@/components/admin/ui";
import { Stars } from "@/components/store/Stars";
import type { TestimonialT } from "@/lib/types";

type Row = TestimonialT & Record<string, unknown>;

export function TestimonialsClient({ items }: { items: Row[] }) {
  return (
    <EntityManager<Row>
      title=""
      hideHeader
      endpoint="/api/admin/testimonials"
      items={items}
      noun="মতামত"
      newLabel="নতুন মতামত"
      emptyText="কোনো মতামত নেই — হোমপেজে এই অংশটি লুকানো আছে। শুধু আসল গ্রাহকের মতামত যোগ করুন।"
      defaults={{ name: "", text: "", rating: 5, avatar: null, order: items.length, isActive: true }}
      fields={[
        { key: "name", label: "গ্রাহকের নাম", required: true },
        { key: "rating", label: "রেটিং", type: "select", options: [5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: "★".repeat(n) })) },
        { key: "text", label: "মতামত", type: "textarea", required: true, rows: 3 },
        { key: "avatar", label: "ছবি (ঐচ্ছিক)", type: "image", aspect: "aspect-square max-w-[140px]" },
        { key: "order", label: "ক্রম", type: "number" },
        { key: "isActive", label: "চালু", type: "toggle" },
      ]}
      toForm={(t) => ({ ...t, rating: String(t.rating) })}
      toPayload={(f) => ({ ...f, rating: Number(f.rating) })}
      columns={[
        { label: "নাম", render: (t) => <span className="font-medium">{t.name}</span> },
        { label: "রেটিং", render: (t) => <Stars value={t.rating} /> },
        { label: "মতামত", render: (t) => <span className="line-clamp-2 max-w-md text-gray-600">{t.text}</span> },
        { label: "অবস্থা", render: (t) => <StatusPill active={t.isActive} /> },
      ]}
    />
  );
}
