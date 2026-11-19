import { notFound } from "next/navigation";
import { isObjectId } from "@/lib/api";
import { plain } from "@/lib/db";
import { Order } from "@/models/Order";
import type { OrderT } from "@/lib/types";
import { getSettings } from "@/lib/settings";
import { bn, bnDate, PAYMENT_METHOD, taka } from "@/lib/format";
import { Logo } from "@/components/Logo";
import { PrintButton } from "@/components/admin/PrintButton";

export const metadata = { title: "ইনভয়েস" };

export default async function Invoice({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isObjectId(id)) notFound();
  const [doc, s] = await Promise.all([Order.findById(id).lean(), getSettings()]);
  if (!doc) notFound();
  const o = plain<OrderT>(doc);
  return (
    <div className="mx-auto max-w-3xl p-6 text-sm text-gray-800 sm:p-10">
      <div className="no-print mb-6 flex justify-end"><PrintButton /></div>
      <div className="flex flex-wrap items-start justify-between gap-6 border-b pb-6">
        <div>
          <Logo logoUrl={s.logo?.url} name={s.siteName} tagline={s.tagline} />
          <div className="mt-3 text-xs text-gray-600">
            {s.address && <p>{s.address}</p>}
            {s.phone && <p>ফোন: {s.phone}</p>}
            {s.email && <p>ইমেইল: {s.email}</p>}
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-brand">ইনভয়েস</p>
          <p className="mt-1">অর্ডার নম্বর: <b>#{o.orderNumber}</b></p>
          <p>তারিখ: {bnDate(o.createdAt)}</p>
        </div>
      </div>
      <div className="grid gap-6 py-6 sm:grid-cols-2">
        <div>
          <p className="mb-1 font-semibold">প্রাপক</p>
          <p>{o.customer.name}</p>
          <p>{o.customer.phone}</p>
          <p>{o.customer.address}{o.customer.city && `, ${o.customer.city}`}</p>
        </div>
        <div className="sm:text-right">
          <p className="mb-1 font-semibold">পেমেন্ট</p>
          <p>{PAYMENT_METHOD[o.paymentMethod]}</p>
          <p>{o.paymentStatus === "paid" ? "পরিশোধিত" : "অপরিশোধিত"}</p>
          {o.transactionId && <p>TrxID: {o.transactionId}</p>}
        </div>
      </div>
      <table className="w-full border text-left">
        <thead className="bg-gray-100">
          <tr><th className="p-2">#</th><th className="p-2">পণ্য</th><th className="p-2 text-right">দাম</th><th className="p-2 text-right">পরিমাণ</th><th className="p-2 text-right">মোট</th></tr>
        </thead>
        <tbody>
          {o.items.map((i, k) => (
            <tr key={k} className="border-t">
              <td className="p-2">{bn(k + 1)}</td>
              <td className="p-2">{i.name}{(i.size || i.color) && <span className="text-xs text-gray-500"> ({[i.size, i.color].filter(Boolean).join(", ")})</span>}</td>
              <td className="p-2 text-right">{taka(i.price)}</td>
              <td className="p-2 text-right">{bn(i.quantity)}</td>
              <td className="p-2 text-right">{taka(i.price * i.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="ml-auto mt-4 w-full max-w-xs space-y-1.5">
        <div className="flex justify-between"><span>সাবটোটাল</span><span>{taka(o.subtotal)}</span></div>
        <div className="flex justify-between"><span>ডেলিভারি চার্জ</span><span>{taka(o.deliveryCharge)}</span></div>
        {o.discount > 0 && <div className="flex justify-between"><span>ছাড়</span><span>-{taka(o.discount)}</span></div>}
        <div className="flex justify-between border-t pt-2 text-base font-bold"><span>মোট</span><span>{taka(o.total)}</span></div>
        {o.paymentStatus !== "paid" && <div className="flex justify-between font-semibold text-brand"><span>ক্যাশ সংগ্রহ</span><span>{taka(o.total)}</span></div>}
      </div>
      <p className="mt-10 text-center text-xs text-gray-500">{s.siteName} থেকে কেনাকাটার জন্য ধন্যবাদ!</p>
    </div>
  );
}
