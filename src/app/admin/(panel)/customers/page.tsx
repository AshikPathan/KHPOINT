import Link from "next/link";
import { requirePageAdmin } from "@/lib/auth";
import { Order } from "@/models/Order";
import { bn, bnDate, taka } from "@/lib/format";
import { Empty, PageHeader } from "@/components/admin/ui";

export const metadata = { title: "গ্রাহক" };

type SP = Promise<{ q?: string }>;

// অর্ডারের মোবাইল নম্বর দিয়ে গ্রাহক তালিকা
export default async function CustomersPage({ searchParams }: { searchParams: SP }) {
  await requirePageAdmin("customers");
  const { q } = await searchParams;
  const match = q
    ? { $or: [{ "customer.name": new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") }, { "customer.phone": new RegExp(q.replace(/\D/g, "") || "^$") }] }
    : {};
  const rows: { _id: string; name: string; email?: string; address: string; orders: number; spent: number; last: Date }[] = await Order.aggregate([
    { $match: match },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: "$customer.phone",
        name: { $first: "$customer.name" },
        email: { $first: "$customer.email" },
        address: { $first: "$customer.address" },
        orders: { $sum: 1 },
        spent: { $sum: { $cond: [{ $in: ["$status", ["cancelled", "returned"]] }, 0, "$total"] } },
        last: { $first: "$createdAt" },
      },
    },
    { $sort: { last: -1 } },
    { $limit: 300 },
  ]);
  return (
    <div>
      <PageHeader title="গ্রাহক" subtitle="যারা অর্ডার করেছেন (মোবাইল নম্বর অনুযায়ী)" />
      <form className="card mb-4 flex gap-3 p-4">
        <input name="q" defaultValue={q} className="input" placeholder="নাম বা মোবাইল দিয়ে খুঁজুন" />
        <button className="btn-primary">খুঁজুন</button>
      </form>
      {rows.length === 0 ? (
        <Empty text="এখনও কোনো গ্রাহক নেই" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500">
              <tr><th className="px-4 py-3">গ্রাহক</th><th className="px-4 py-3">ঠিকানা</th><th className="px-4 py-3">অর্ডার</th><th className="px-4 py-3">মোট কেনাকাটা</th><th className="px-4 py-3">শেষ অর্ডার</th></tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((c) => (
                <tr key={c._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3"><p className="font-medium">{c.name}</p><a href={`tel:${c._id}`} className="text-xs text-brand">{c._id}</a>{c.email && <p className="text-xs text-gray-500">{c.email}</p>}</td>
                  <td className="max-w-xs px-4 py-3 text-xs text-gray-600">{c.address}</td>
                  <td className="px-4 py-3"><Link href={`/admin/orders?q=${c._id}`} className="font-semibold text-brand hover:underline">{bn(c.orders)}টি</Link></td>
                  <td className="px-4 py-3 font-semibold">{taka(c.spent)}</td>
                  <td className="px-4 py-3 text-gray-600">{bnDate(c.last)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
