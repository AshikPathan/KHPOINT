import Link from "next/link";
import type { FilterQuery } from "mongoose";
import { requirePageAdmin } from "@/lib/auth";
import { Order } from "@/models/Order";
import { bn, ORDER_STATUS } from "@/lib/format";
import { OrdersTable } from "@/components/admin/OrdersTable";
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
        <input name="q" defaultValue={sp.q} className="input" placeholder="অর্ডার নম্বর, নাম, মোবাইল, জেলা বা থানা দিয়ে খুঁজুন" />
        <input name="from" type="date" defaultValue={sp.from} className="input" aria-label="শুরুর তারিখ" />
        <input name="to" type="date" defaultValue={sp.to} className="input" aria-label="শেষ তারিখ" />
        <button className="btn-primary">খুঁজুন</button>
      </form>

      {orders.length === 0 ? (
        <Empty text="কোনো অর্ডার পাওয়া যায়নি" />
      ) : (
        <OrdersTable
          orders={orders.map((o) => ({
            _id: String(o._id),
            orderNumber: o.orderNumber,
            itemCount: o.items.length,
            customer: { name: o.customer?.name ?? "", phone: o.customer?.phone ?? "", address: o.customer?.address ?? "", city: o.customer?.city ?? "" },
            createdAt: new Date(o.createdAt).toISOString(),
            total: o.total ?? 0,
            paymentMethod: o.paymentMethod,
            paymentStatus: o.paymentStatus,
            status: o.status,
          }))}
        />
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
