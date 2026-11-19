"use client";
import { Download } from "lucide-react";
import { EntityManager } from "@/components/admin/EntityManager";
import { bnDate, bn } from "@/lib/format";

type Row = { _id: string; email: string; createdAt: string } & Record<string, unknown>;

export function SubscribersClient({ items }: { items: Row[] }) {
  const csv = () => {
    const blob = new Blob(["email,date\n" + items.map((i) => `${i.email},${i.createdAt.slice(0, 10)}`).join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "subscribers.csv";
    a.click();
  };
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-600">মোট {bn(items.length)} জন ইমেইল দিয়েছেন</p>
        {items.length > 0 && <button className="btn-outline" onClick={csv}><Download className="h-4 w-4" /> CSV ডাউনলোড</button>}
      </div>
      <EntityManager<Row>
        title=""
        hideHeader
        canCreate={false}
        endpoint="/api/admin/subscribers"
        items={items}
        fields={[]}
        defaults={{}}
        emptyText="এখনও কেউ নিউজলেটারে ইমেইল দেয়নি"
        columns={[
          { label: "ইমেইল", render: (s) => s.email },
          { label: "তারিখ", render: (s) => bnDate(s.createdAt, true) },
        ]}
      />
    </div>
  );
}
