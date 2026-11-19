"use client";
import { EntityManager } from "@/components/admin/EntityManager";
import { StatusPill } from "@/components/admin/ui";
import { bn, bnDate, taka } from "@/lib/format";
import type { CouponT } from "@/lib/types";

type Row = CouponT & Record<string, unknown>;

export function CouponsClient({ items }: { items: Row[] }) {
  return (
    <EntityManager<Row>
      title="কুপন / ডিসকাউন্ট কোড"
      subtitle="চেকআউটে গ্রাহক কুপন কোড দিয়ে ছাড় পাবে"
      endpoint="/api/admin/coupons"
      items={items}
      noun="কুপন"
      newLabel="নতুন কুপন"
      emptyText="কোনো কুপন নেই"
      defaults={{ code: "", type: "percent", value: 10, minOrder: 0, maxDiscount: 0, usageLimit: 0, expiresAt: "", isActive: true }}
      toForm={(c) => ({ ...c, expiresAt: c.expiresAt ? String(c.expiresAt).slice(0, 10) : "" })}
      fields={[
        { key: "code", label: "কুপন কোড", required: true, placeholder: "যেমন EID20" },
        { key: "type", label: "ছাড়ের ধরন", type: "select", options: [{ value: "percent", label: "শতাংশ (%)" }, { value: "fixed", label: "নির্দিষ্ট টাকা (৳)" }] },
        { key: "value", label: "ছাড়ের পরিমাণ", type: "number", required: true },
        { key: "maxDiscount", label: "সর্বোচ্চ ছাড় (৳)", type: "number", hint: "শুধু % এর জন্য। ০ = সীমা নেই" },
        { key: "minOrder", label: "সর্বনিম্ন অর্ডার (৳)", type: "number", hint: "০ = যেকোনো অর্ডারে" },
        { key: "usageLimit", label: "মোট কতবার ব্যবহার করা যাবে", type: "number", hint: "০ = সীমা নেই" },
        { key: "expiresAt", label: "মেয়াদ শেষের তারিখ", type: "date", hint: "খালি রাখলে মেয়াদ নেই" },
        { key: "isActive", label: "চালু", type: "toggle" },
      ]}
      columns={[
        { label: "কোড", render: (c) => <span className="font-mono font-bold">{c.code}</span> },
        { label: "ছাড়", render: (c) => (c.type === "percent" ? `${bn(c.value)}%` : taka(c.value)) },
        { label: "ব্যবহার", render: (c) => `${bn(c.usedCount)}${c.usageLimit ? ` / ${bn(c.usageLimit)}` : ""}` },
        { label: "মেয়াদ", render: (c) => (c.expiresAt ? bnDate(c.expiresAt) : "—") },
        { label: "অবস্থা", render: (c) => <StatusPill active={c.isActive} /> },
      ]}
    />
  );
}
