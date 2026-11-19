import Link from "next/link";
import { ClipboardList, Clock, PackageX, Wallet, ArrowRight } from "lucide-react";
import { requirePageAdmin } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { getSettings } from "@/lib/settings";
import { bn, bnDate, taka } from "@/lib/format";
import { OrderStatusBadge } from "@/components/admin/OrderStatus";
import { DemoData } from "@/components/admin/DemoData";
import { demoCounts } from "@/lib/demo";
import { RANGE_LABELS, resolveRange } from "@/lib/daterange";
import { CircleCheck, CircleX, CalendarDays } from "lucide-react";

type SP = Promise<{ denied?: string; range?: string; from?: string; to?: string }>;

export default async function Dashboard({ searchParams }: { searchParams: SP }) {
  const admin = await requirePageAdmin();
  const sp = await searchParams;
  const { denied } = sp;
  if (!can(admin, "dashboard"))
    return (
      <div className="card p-8 text-center">
        <h1 className="text-xl font-bold">স্বাগতম, {admin.name}</h1>
        <p className="mt-2 text-gray-600">বাম পাশের মেনু থেকে আপনার কাজের অংশ বেছে নিন।</p>
      </div>
    );

  const s = await getSettings();
  const r = resolveRange(sp.range, sp.from, sp.to);
  const when = r.gte && r.lt ? { createdAt: { $gte: r.gte, $lt: r.lt } } : {};
  const VOID = ["cancelled", "returned"];
  const [periodOrders, pending, completed, voided, salesAgg, lowStock, recent] = await Promise.all([
    Order.countDocuments(when),
    Order.countDocuments({ ...when, status: "pending" }),
    Order.countDocuments({ ...when, status: "delivered" }),
    Order.countDocuments({ ...when, status: { $in: VOID } }),
    Order.aggregate([{ $match: { ...when, status: { $nin: VOID } } }, { $group: { _id: null, sum: { $sum: "$total" } } }]),
    Product.find({ isActive: true, stock: { $lte: s.lowStockLimit } }).sort({ stock: 1 }).limit(8).select("name stock slug").lean(),
    Order.find(when).sort({ createdAt: -1 }).limit(15).lean(),
  ]);
  const [demo, productTotal] = await Promise.all([demoCounts(), Product.countDocuments()]);

  const periodLabel =
    r.key === "custom"
      ? r.from === r.to
        ? bnDate(r.from!)
        : `${bnDate(r.from!)} — ${bnDate(r.to!)}`
      : RANGE_LABELS[r.key];
  const ordersHref = r.from && r.to ? `/admin/orders?from=${r.from}&to=${r.to}` : "/admin/orders";

  const cards = [
    { label: "অর্ডার", value: bn(periodOrders), sub: periodLabel, icon: ClipboardList, color: "bg-blue-50 text-blue-700" },
    { label: "বিক্রি", value: taka(salesAgg[0]?.sum ?? 0), sub: "বাতিল ও রিটার্ন বাদে", icon: Wallet, color: "bg-emerald-50 text-emerald-700" },
    { label: "পেন্ডিং", value: bn(pending), sub: "নিশ্চিত করা বাকি", icon: Clock, color: "bg-amber-50 text-amber-700" },
    { label: "কমপ্লিট", value: bn(completed), sub: "ডেলিভারি সম্পন্ন", icon: CircleCheck, color: "bg-violet-50 text-violet-700" },
    { label: "বাতিল ও রিটার্ন", value: bn(voided), sub: periodLabel, icon: CircleX, color: "bg-red-50 text-red-700" },
  ];


  return (
    <div>
      {denied && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">ওই অংশে ঢোকার অনুমতি আপনার নেই।</p>}
      <h1 className="text-2xl font-bold">স্বাগতম, {admin.name} 👋</h1>
      <p className="mt-1 text-sm text-gray-500">আপনার দোকানের অবস্থা — <b className="text-gray-800">{periodLabel}</b></p>

      {admin.role === "admin" && <DemoData products={demo.products} banners={demo.banners} total={productTotal} outdated={demo.outdated} demoTotal={demo.total} />}

      <div className="card mt-6 flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {Object.entries(RANGE_LABELS).map(([k, label]) => (
            <Link
              key={k}
              href={k === "today" ? "/admin" : `/admin?range=${k}`}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${r.key === k ? "bg-brand text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
            >
              {label}
            </Link>
          ))}
        </div>
        <form className="flex flex-wrap items-center gap-2" action="/admin">
          <CalendarDays className="hidden h-5 w-5 text-gray-500 sm:block" />
          <input type="date" name="from" defaultValue={r.from ?? ""} className="input w-auto py-2" aria-label="শুরুর তারিখ" />
          <span className="text-sm text-gray-500">থেকে</span>
          <input type="date" name="to" defaultValue={r.to ?? ""} className="input w-auto py-2" aria-label="শেষ তারিখ" />
          <button className={`btn py-2 ${r.key === "custom" ? "bg-brand text-white" : "btn-primary"}`}>দেখুন</button>
        </form>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className="card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">{c.label}</p>
              <span className={`rounded-lg p-2 ${c.color}`}><c.icon className="h-5 w-5" /></span>
            </div>
            <p className="mt-2 text-2xl font-bold">{c.value}</p>
            <p className="mt-1 text-xs text-gray-500">{c.sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <h2 className="font-semibold">অর্ডার — {periodLabel}</h2>
            <Link href={ordersHref} className="flex items-center gap-1 text-sm font-medium text-brand">সব দেখুন <ArrowRight className="h-4 w-4" /></Link>
          </div>
          {recent.length === 0 ? (
            <p className="p-8 text-center text-sm text-gray-500">এই সময়ে কোনো অর্ডার আসেনি</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <tbody className="divide-y">
                  {recent.map((o) => (
                    <tr key={String(o._id)} className="hover:bg-gray-50">
                      <td className="px-5 py-3"><Link href={`/admin/orders/${o._id}`} className="font-semibold text-brand">#{o.orderNumber}</Link></td>
                      <td className="px-5 py-3">{o.customer?.name}<p className="text-xs text-gray-500">{o.customer?.phone}{o.customer?.address && ` · ${o.customer.address}`}</p></td>
                      <td className="px-5 py-3 text-gray-500">{bnDate(o.createdAt, true)}</td>
                      <td className="px-5 py-3 font-semibold">{taka(o.total)}</td>
                      <td className="px-5 py-3"><OrderStatusBadge status={o.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="card">
          <div className="flex items-center gap-2 border-b px-5 py-4">
            <PackageX className="h-5 w-5 text-red-600" />
            <h2 className="font-semibold">স্টক কম ({bn(s.lowStockLimit)} বা তার কম)</h2>
          </div>
          {lowStock.length === 0 ? (
            <p className="p-6 text-center text-sm text-gray-500">সব পণ্যের পর্যাপ্ত স্টক আছে</p>
          ) : (
            <ul className="divide-y">
              {lowStock.map((p) => (
                <li key={String(p._id)} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                  <Link href={`/admin/products/${p._id}`} className="line-clamp-1 hover:text-brand">{p.name}</Link>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${p.stock === 0 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"}`}>
                    {p.stock === 0 ? "শেষ" : `${bn(p.stock)}টি`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
