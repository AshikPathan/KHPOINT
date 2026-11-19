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

function startOfToday() {
  // বাংলাদেশ সময় অনুযায়ী আজকের শুরু
  const now = new Date(Date.now() + 6 * 3600 * 1000);
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - 6 * 3600 * 1000);
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const admin = await requirePageAdmin();
  const { denied } = await searchParams;
  if (!can(admin, "dashboard"))
    return (
      <div className="card p-8 text-center">
        <h1 className="text-xl font-bold">স্বাগতম, {admin.name}</h1>
        <p className="mt-2 text-gray-600">বাম পাশের মেনু থেকে আপনার কাজের অংশ বেছে নিন।</p>
      </div>
    );

  const s = await getSettings();
  const today = startOfToday();
  const [todayOrders, totalOrders, pending, salesAgg, todaySalesAgg, lowStock, recent] = await Promise.all([
    Order.countDocuments({ createdAt: { $gte: today } }),
    Order.countDocuments(),
    Order.countDocuments({ status: "pending" }),
    Order.aggregate([{ $match: { status: { $nin: ["cancelled", "returned"] } } }, { $group: { _id: null, sum: { $sum: "$total" } } }]),
    Order.aggregate([{ $match: { status: { $nin: ["cancelled", "returned"] }, createdAt: { $gte: today } } }, { $group: { _id: null, sum: { $sum: "$total" } } }]),
    Product.find({ isActive: true, stock: { $lte: s.lowStockLimit } }).sort({ stock: 1 }).limit(8).select("name stock slug").lean(),
    Order.find().sort({ createdAt: -1 }).limit(8).lean(),
  ]);

  const [demo, productTotal] = await Promise.all([demoCounts(), Product.countDocuments()]);

  const cards = [
    { label: "আজকের অর্ডার", value: bn(todayOrders), sub: `আজকের বিক্রি ${taka(todaySalesAgg[0]?.sum ?? 0)}`, icon: ClipboardList, color: "bg-blue-50 text-blue-700" },
    { label: "মোট অর্ডার", value: bn(totalOrders), sub: "সব সময়ের", icon: ClipboardList, color: "bg-violet-50 text-violet-700" },
    { label: "মোট বিক্রি", value: taka(salesAgg[0]?.sum ?? 0), sub: "বাতিল অর্ডার বাদে", icon: Wallet, color: "bg-emerald-50 text-emerald-700" },
    { label: "পেন্ডিং অর্ডার", value: bn(pending), sub: "নিশ্চিত করা বাকি", icon: Clock, color: "bg-amber-50 text-amber-700" },
  ];

  return (
    <div>
      {denied && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">ওই অংশে ঢোকার অনুমতি আপনার নেই।</p>}
      <h1 className="text-2xl font-bold">স্বাগতম, {admin.name} 👋</h1>
      <p className="mt-1 text-sm text-gray-500">আপনার দোকানের আজকের অবস্থা</p>

      {admin.role === "admin" && <DemoData products={demo.products} banners={demo.banners} total={productTotal} />}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
            <h2 className="font-semibold">সাম্প্রতিক অর্ডার</h2>
            <Link href="/admin/orders" className="flex items-center gap-1 text-sm font-medium text-brand">সব দেখুন <ArrowRight className="h-4 w-4" /></Link>
          </div>
          {recent.length === 0 ? (
            <p className="p-8 text-center text-sm text-gray-500">এখনও কোনো অর্ডার আসেনি</p>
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
