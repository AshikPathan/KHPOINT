import Link from "next/link";
import type { FilterQuery } from "mongoose";
import { requirePageAdmin } from "@/lib/auth";
import { Order } from "@/models/Order";
import { bn, bnDate, ORDER_STATUS, PAYMENT_METHOD, taka } from "@/lib/format";
import { PaymentBadge } from "@/components/admin/OrderStatus";
import { OrderQuickStatus } from "@/components/admin/OrderQuickStatus";
import { Pencil } from "lucide-react";
import { PageHeader, Empty } from "@/components/admin/ui";

const PER = 30;
type SP = Promise<{ status?: string; q?: string; from?: string; to?: string; page?: string }>;

export default async function OrdersPage({ searchParams }: { searchParams: SP }) {
  await requirePageAdmin("orders");
  const sp = await searchParams;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const filter: FilterQuery<any> = {};
  if (sp.status && ORDER_STATUS[sp.status]) filter.status = sp.status;
  if (sp.q) {
    const rx = new RegExp(sp.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ orderNumber: rx }, { "customer.name": rx }, { "customer.phone": rx }, { "customer.city": rx }, { "customer.address": rx }];
  }
  if (sp.from || sp.to) {
    filter.createdAt = {};
    if (sp.from) filter.createdAt.$gte = new Date(`${sp.from}T00:00:00+06:00`);
    if (sp.to) filter.createdAt.$lte = new Date(`${sp.to}T23:59:59+06:00`);
  }
  const page = Math.max(1, Number(sp.page) || 1);
  const [orders, total, counts] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * PER).limit(PER).lean(),
    Order.countDocuments(filter),
    Order.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [c._id, c.n]));
  const all = counts.reduce((s, c) => s + c.n, 0);
  const pages = Math.ceil(total / PER);
  const qs = (extra: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    const merged = { status: sp.status, q: sp.q, from: sp.from, to: sp.to, ...extra };
    Object.entries(merged).forEach(([k, v]) => v && u.set(k, v));
    return `/admin/orders?${u.toString()}`;
  };

  return (
    <div>
      <PageHeader title="অর্ডার" subtitle={`মোট ${bn(total)}টি অর্ডার`} />
      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
        <Link href={qs({ status: undefined, page: undefined })} className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium ${!sp.status ? "bg-brand text-white" : "bg-white text-gray-700"}`}>
          সব ({bn(all)})
        </Link>
        {Object.entries(ORDER_STATUS).map(([k, v]) => (
          <Link key={k} href={qs({ status: k, page: undefined })} className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium ${sp.status === k ? "bg-brand text-white" : "bg-white text-gray-700"}`}>
            {v.label} ({bn(countMap[k] ?? 0)})
          </Link>
        ))}
      </div>
      <form className="card mb-4 grid gap-3 p-4 sm:grid-cols-[1fr_auto_auto_auto]">
        {sp.status && <input type="hidden" name="status" value={sp.status} />}
        <input name="q" defaultValue={sp.q} className="input" placeholder="অর্ডার নম্বর, নাম, মোবাইল বা জেলা দিয়ে খুঁজুন" />
        <input name="from" type="date" defaultValue={sp.from} className="input" aria-label="শুরুর তারিখ" />
        <input name="to" type="date" defaultValue={sp.to} className="input" aria-label="শেষ তারিখ" />
        <button className="btn-primary">খুঁজুন</button>
      </form>

      {orders.length === 0 ? (
        <Empty text="কোনো অর্ডার পাওয়া যায়নি" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[1040px] text-sm">
            <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500">
              <tr>
                <th className="px-4 py-3">অর্ডার</th><th className="px-4 py-3">গ্রাহক</th><th className="px-4 py-3">ঠিকানা</th><th className="px-4 py-3">তারিখ</th>
                <th className="px-4 py-3">মোট</th><th className="px-4 py-3">পেমেন্ট</th><th className="px-4 py-3">অবস্থা</th><th className="px-4 py-3 text-right">এডিট</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map((o) => (
                <tr key={String(o._id)} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <Link href={`/admin/orders/${o._id}`} className="font-semibold text-brand hover:underline">#{o.orderNumber}</Link>
                    <p className="text-xs text-gray-500">{bn(o.items.length)}টি পণ্য</p>
                  </td>
                  <td className="px-4 py-3">{o.customer?.name}<a href={`tel:${o.customer?.phone}`} className="block text-xs text-brand">{o.customer?.phone}</a></td>
                  <td className="max-w-[260px] px-4 py-3">
                    <p className="font-semibold text-gray-900">{o.customer?.city || <span className="font-normal text-red-600">জেলা নেই</span>}</p>
                    <p className="line-clamp-2 text-xs text-gray-600">{o.customer?.address}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{bnDate(o.createdAt, true)}</td>
                  <td className="px-4 py-3 font-semibold">{taka(o.total)}</td>
                  <td className="px-4 py-3"><p className="mb-1 text-xs text-gray-600">{PAYMENT_METHOD[o.paymentMethod]}</p><PaymentBadge status={o.paymentStatus} /></td>
                  <td className="px-4 py-3"><OrderQuickStatus id={String(o._id)} status={o.status} /></td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/orders/${o._id}`} className="btn-outline px-3 py-1.5 text-xs"><Pencil className="h-3.5 w-3.5" /> খুলুন</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <Link key={p} href={qs({ page: String(p) })} className={`rounded-lg px-3 py-1.5 text-sm ${p === page ? "bg-brand text-white" : "bg-white"}`}>{bn(p)}</Link>
          ))}
        </div>
      )}
    </div>
  );
}
