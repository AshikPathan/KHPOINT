"use client";
import Link from "next/link";
import { EntityManager } from "@/components/admin/EntityManager";
import { StatusPill } from "@/components/admin/ui";
import type { PageT } from "@/lib/types";

type Row = PageT & Record<string, unknown>;

export function PagesClient({ items }: { items: Row[] }) {
  return (
    <EntityManager<Row>
      title="পেজ"
      subtitle="আমাদের সম্পর্কে, রিটার্ন নীতি, গোপনীয়তা নীতি ইত্যাদি পেজ — ফুটারের লিংকগুলো এগুলোতে যায়"
      endpoint="/api/admin/pages"
      items={items}
      noun="পেজ"
      newLabel="নতুন পেজ"
      wide
      defaults={{ title: "", slug: "", content: "", isActive: true, seo: { title: "", description: "" } }}
      fields={[
        { key: "title", label: "শিরোনাম", required: true },
        { key: "slug", label: "লিংক (slug)", hint: "যেমন about → /page/about" },
        { key: "content", label: "লেখা", type: "textarea", rows: 14 },
        { key: "seo.title", label: "SEO টাইটেল" },
        { key: "seo.description", label: "SEO বিবরণ" },
        { key: "isActive", label: "চালু", type: "toggle" },
      ]}
      columns={[
        { label: "শিরোনাম", render: (p) => <span className="font-medium">{p.title}</span> },
        { label: "লিংক", render: (p) => <Link href={`/page/${p.slug}`} target="_blank" className="text-brand hover:underline">/page/{p.slug}</Link> },
        { label: "অবস্থা", render: (p) => <StatusPill active={p.isActive} /> },
      ]}
    />
  );
}
