import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Printer, Phone } from "lucide-react";
import { requirePageAdmin } from "@/lib/auth";
import { isObjectId } from "@/lib/api";
import { plain } from "@/lib/db";
import { Order } from "@/models/Order";
import type { OrderT } from "@/lib/types";
import { bn, bnDate, img, ORDER_STATUS, PAYMENT_METHOD, taka } from "@/lib/format";
import { OrderStatusBadge, PaymentBadge } from "@/components/admin/OrderStatus";
import { OrderActions } from "@/components/admin/OrderActions";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  await requirePageAdmin("orders");
  const { id } = await params;
  if (!isObjectId(id)) notFound();
  const doc = await Order.findById(id).lean();
  if (!doc) notFound();
  const o = plain<OrderT>(doc);
  const prevOrders = await Order.countDocuments({ "customer.phone": o.customer.phone, _id: { $ne: o._id } });

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin/orders" className="mb-2 flex items-center gap-1 text-sm text-gray-500 hover:text-brand"><ArrowLeft className="h-4 w-4" /> সব অর্ডার</Link>
          <h1 className="flex flex-wrap items-center gap-3 text-2xl font-bold">অর্ডার #{o.orderNumber} <OrderStatusBadge status={o.status} /></h1>
          <p className="mt-1 text-sm text-gray-500">{bnDate(o.createdAt, true)}</p>
        </div>
        <Link href={`/admin/orders/${o._id}/invoice`} target="_blank" className="btn-outline"><Printer className="h-4 w-4" /> ইনভয়েস প্রিন্ট</Link>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="card overflow-hidden">
            <h2 className="border-b px-5 py-4 font-semibold">পণ্য</h2>
            <ul className="divide-y">
              {o.items.map((i, k) => (
                <li key={k} className="flex items-center gap-4 px-5 py-3">
                  <span className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-100">{i.image && <img src={img(i.image, 120)} alt="" className="h-full w-full object-cover" />}</span>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-medium">{i.name}</p>
                    <p className="text-xs text-gray-500">{[i.size && `সাইজ: ${i.size}`, i.color && `রং: ${i.color}`].filter(Boolean).join(" · ")}</p>
                  </div>
                  <span className="text-sm text-gray-600">{bn(i.quantity)} × {taka(i.price)}</span>
                  <span className="w-24 text-right font-semibold">{taka(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="space-y-1.5 border-t bg-gray-50 px-5 py-4 text-sm">
              <div className="flex justify-between"><span>সাবটোটাল</span><span>{taka(o.subtotal)}</span></div>
              <div className="flex justify-between"><span>ডেলিভারি চার্জ ({o.deliveryZone === "inside" ? "ঢাকার ভেতরে" : "ঢাকার বাইরে"})</span><span>{taka(o.deliveryCharge)}</span></div>
              {o.discount > 0 && <div className="flex justify-between text-emerald-700"><span>ছাড় {o.couponCode && `(${o.couponCode})`}</span><span>-{taka(o.discount)}</span></div>}
              <div className="flex justify-between border-t pt-2 text-base font-bold"><span>মোট</span><span>{taka(o.total)}</span></div>
            </div>
          </section>

          <div className="grid gap-6 md:grid-cols-2">
            <section className="card p-5 text-sm">
              <h2 className="mb-3 font-semibold">গ্রাহক</h2>
              <p className="font-medium">{o.customer.name}</p>
              <a href={`tel:${o.customer.phone}`} className="mt-1 flex items-center gap-1.5 text-brand"><Phone className="h-4 w-4" />{o.customer.phone}</a>
              {o.customer.email && <p className="mt-1 text-gray-600">{o.customer.email}</p>}
              <div className="mt-3 rounded-lg bg-cream p-3">
                <p className="text-xs font-semibold text-gray-500">ডেলিভারির ঠিকানা</p>
                <p className="mt-1 text-gray-900"><span className="text-gray-500">বিভাগ/জেলা:</span> <b>{o.customer.address}</b></p>
                <p className="mt-1 text-gray-900"><span className="text-gray-500">থানা/শহর:</span> <b>{o.customer.city || <span className="font-normal text-red-600">দেওয়া হয়নি — এডিট করে বসান</span>}</b></p>
              </div>
              {o.customer.note && <p className="mt-3 rounded-lg bg-amber-50 p-2.5 text-amber-900">নির্দেশনা: {o.customer.note}</p>}
              <p className="mt-3 text-xs text-gray-500">এই নম্বর থেকে আগের অর্ডার: {bn(prevOrders)}টি</p>
            </section>
            <section className="card p-5 text-sm">
              <h2 className="mb-3 font-semibold">পেমেন্ট</h2>
              <p>{PAYMENT_METHOD[o.paymentMethod]}</p>
              <div className="mt-2"><PaymentBadge status={o.paymentStatus} /></div>
              {o.paymentNumber && <p className="mt-3">পাঠানো নম্বর: <b>{o.paymentNumber}</b></p>}
              {o.transactionId && <p className="mt-1">ট্রানজেকশন আইডি: <b>{o.transactionId}</b></p>}
            </section>
          </div>

          <section className="card p-5">
            <h2 className="mb-4 font-semibold">অবস্থার ইতিহাস</h2>
            <ol className="space-y-3 border-l-2 border-gray-200 pl-5">
              {[...o.statusHistory].reverse().map((h, k) => (
                <li key={k} className="relative text-sm">
                  <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-brand" />
                  <p className="font-medium">{ORDER_STATUS[h.status]?.label ?? h.status}</p>
                  {h.note && <p className="text-gray-600">{h.note}</p>}
                  <p className="text-xs text-gray-500">{bnDate(h.at, true)}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <OrderActions
          id={o._id}
          status={o.status}
          paymentStatus={o.paymentStatus}
          courier={o.courier ?? {}}
          adminNote={o.adminNote ?? ""}
          steadfastReady={Boolean(process.env.STEADFAST_API_KEY && process.env.STEADFAST_SECRET_KEY)}
          customer={o.customer}
          deliveryZone={o.deliveryZone}
          deliveryCharge={o.deliveryCharge}
          discount={o.discount}
          subtotal={o.subtotal}
        />
      </div>
    </div>
  );
}
