import { requirePageAdmin } from "@/lib/auth";
import { Order } from "@/models/Order";
import { bn, ORDER_STATUS, taka } from "@/lib/format";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "রিপোর্ট" };

const RANGES: Record<string, { label: string; days: number }> = {
  "7": { label: "শেষ ৭ দিন", days: 7 },
  "30": { label: "শেষ ৩০ দিন", days: 30 },
  "90": { label: "শেষ ৯০ দিন", days: 90 },
  "365": { label: "শেষ ১ বছর", days: 365 },
};

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  await requirePageAdmin("reports");
  const { range = "30" } = await searchParams;
  const r = RANGES[range] ?? RANGES["30"];
  const since = new Date(Date.now() - r.days * 86400000);
  const valid = { createdAt: { $gte: since }, status: { $nin: ["cancelled", "returned"] } };
  const monthly = r.days > 60;

  const [summary, byPeriod, top, byStatus] = await Promise.all([
    Order.aggregate([{ $match: valid }, { $group: { _id: null, sales: { $sum: "$total" }, orders: { $sum: 1 }, items: { $sum: { $sum: "$items.quantity" } } } }]),
    Order.aggregate([
      { $match: valid },
      { $group: { _id: { $dateToString: { format: monthly ? "%Y-%m" : "%Y-%m-%d", date: "$createdAt", timezone: "Asia/Dhaka" } }, sales: { $sum: "$total" }, orders: { $sum: 1 } } },
      { $sort: { _id: -1 } },
    ]),
    Order.aggregate([
      { $match: valid },
      { $unwind: "$items" },
      { $group: { _id: "$items.name", qty: { $sum: "$items.quantity" }, revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } } } },
      { $sort: { qty: -1 } },
      { $limit: 10 },
    ]),
    Order.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: "$status", n: { $sum: 1 } } }]),
  ]);
  const s = summary[0] ?? { sales: 0, orders: 0, items: 0 };
  const max = Math.max(1, ...byPeriod.map((p) => p.sales));
  const fmtPeriod = (id: string) =>
    new Date(monthly ? `${id}-01` : id).toLocaleDateString("bn-BD", monthly ? { month: "long", year: "numeric" } : { day: "numeric", month: "long" });

  return (
    <div>
      <PageHeader title="বিক্রির রিপোর্ট" subtitle="বাতিল ও রিটার্ন অর্ডার বাদ দিয়ে হিসাব">
        <form className="flex gap-2">
          <select name="range" defaultValue={range} className="input w-auto">
            {Object.entries(RANGES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <button className="btn-primary">দেখুন</button>
        </form>
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["মোট বিক্রি", taka(s.sales)],
          ["মোট অর্ডার", bn(s.orders)],
          ["বিক্রিত পণ্য", `${bn(s.items)}টি`],
          ["গড় অর্ডার মূল্য", taka(s.orders ? s.sales / s.orders : 0)],
        ].map(([l, v]) => (
          <div key={l} className="card p-5"><p className="text-sm text-gray-500">{l}</p><p className="mt-1 text-2xl font-bold">{v}</p></div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="card overflow-hidden">
          <h2 className="border-b px-5 py-4 font-semibold">{monthly ? "মাস অনুযায়ী" : "দিন অনুযায়ী"} বিক্রি</h2>
          {byPeriod.length === 0 ? <p className="p-6 text-center text-sm text-gray-500">এই সময়ে কোনো বিক্রি নেই</p> : (
            <table className="w-full text-sm">
              <tbody className="divide-y">
                {byPeriod.map((p) => (
                  <tr key={p._id}>
                    <td className="whitespace-nowrap px-5 py-2.5">{fmtPeriod(p._id)}</td>
                    <td className="w-full px-2 py-2.5"><div className="h-2 rounded-full bg-brand" style={{ width: `${(p.sales / max) * 100}%` }} /></td>
                    <td className="whitespace-nowrap px-5 py-2.5 text-right font-semibold">{taka(p.sales)}<span className="block text-xs font-normal text-gray-500">{bn(p.orders)}টি অর্ডার</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        <div className="space-y-6">
          <section className="card overflow-hidden">
            <h2 className="border-b px-5 py-4 font-semibold">সবচেয়ে বেশি বিক্রি হওয়া পণ্য</h2>
            {top.length === 0 ? <p className="p-6 text-center text-sm text-gray-500">কোনো তথ্য নেই</p> : (
              <table className="w-full text-sm">
                <tbody className="divide-y">
                  {top.map((t, i) => (
                    <tr key={t._id}><td className="px-5 py-2.5 text-gray-500">{bn(i + 1)}</td><td className="px-2 py-2.5">{t._id}</td><td className="px-2 py-2.5 text-right">{bn(t.qty)}টি</td><td className="px-5 py-2.5 text-right font-semibold">{taka(t.revenue)}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
          <section className="card p-5">
            <h2 className="mb-3 font-semibold">অর্ডারের অবস্থা (এই সময়ে)</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {Object.entries(ORDER_STATUS).map(([k, v]) => (
                <div key={k} className={`rounded-lg p-3 ${v.color}`}><p className="text-xs">{v.label}</p><p className="text-xl font-bold">{bn(byStatus.find((b) => b._id === k)?.n ?? 0)}</p></div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
