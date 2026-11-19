"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash, X } from "lucide-react";
import { api } from "./api";
import { Spinner } from "./ui";
import { PaymentBadge } from "./OrderStatus";
import { OrderQuickStatus } from "./OrderQuickStatus";
import { useToast } from "@/components/Toast";
import { bn, bnDate, PAYMENT_METHOD, taka } from "@/lib/format";

export type OrderRow = {
  _id: string;
  orderNumber: string;
  itemCount: number;
  customer: { name: string; phone: string; address: string; city?: string };
  createdAt: string;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
};

export function OrdersTable({ orders }: { orders: OrderRow[] }) {
  const router = useRouter();
  const toast = useToast();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const allIds = useMemo(() => orders.map((o) => o._id), [orders]);
  const allChecked = selected.size > 0 && selected.size === allIds.length;

  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  async function removeSelected() {
    const ids = [...selected].filter((id) => allIds.includes(id));
    if (ids.length === 0) return;
    if (!confirm(`নির্বাচিত ${bn(ids.length)}টি অর্ডার স্থায়ীভাবে ডিলিট করবেন?\n\nএগুলো আর ফেরত আনা যাবে না। বাতিল না হওয়া অর্ডারের পণ্যের স্টক আবার ফেরত যোগ হবে।`)) return;
    setBusy(true);
    try {
      const r = await api<{ deleted: number }>("/api/admin/orders/delete", "POST", { ids });
      toast(`${bn(r.deleted)}টি অর্ডার ডিলিট হয়েছে`);
      setSelected(new Set());
      router.refresh();
    } catch (e) {
      toast((e as Error).message, true);
    }
    setBusy(false);
  }

  return (
    <div>
      {selected.size > 0 && (
        <div className="sticky top-14 z-20 mb-3 flex flex-wrap items-center gap-3 rounded-xl bg-brand px-4 py-3 text-white shadow-lg lg:top-2">
          <span className="text-sm font-semibold">{bn(selected.size)}টি অর্ডার বাছাই করা হয়েছে</span>
          <button className="btn ml-auto bg-red-600 py-2 text-white hover:bg-red-700" disabled={busy} onClick={removeSelected}>
            {busy ? <Spinner /> : <Trash className="h-4 w-4" />} ডিলিট করুন
          </button>
          <button className="btn bg-white/15 py-2 text-white hover:bg-white/25" onClick={() => setSelected(new Set())}>
            <X className="h-4 w-4" /> বাছাই বাতিল
          </button>
        </div>
      )}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[1080px] text-sm">
          <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500">
            <tr>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  className="h-4 w-4 cursor-pointer accent-brand"
                  aria-label="সব বাছাই করুন"
                  checked={allChecked}
                  onChange={() => setSelected(allChecked ? new Set() : new Set(allIds))}
                />
              </th>
              <th className="px-4 py-3">অর্ডার</th><th className="px-4 py-3">গ্রাহক</th><th className="px-4 py-3">ঠিকানা</th><th className="px-4 py-3">তারিখ</th>
              <th className="px-4 py-3">মোট</th><th className="px-4 py-3">পেমেন্ট</th><th className="px-4 py-3">অবস্থা</th><th className="px-4 py-3 text-right">এডিট</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {orders.map((o) => (
              <tr key={o._id} className={selected.has(o._id) ? "bg-brand-soft/60" : "hover:bg-gray-50"}>
                <td className="px-4 py-3">
                  <input type="checkbox" className="h-4 w-4 cursor-pointer accent-brand" aria-label={`অর্ডার ${o.orderNumber} বাছাই`} checked={selected.has(o._id)} onChange={() => toggle(o._id)} />
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/orders/${o._id}`} className="font-semibold text-brand hover:underline">#{o.orderNumber}</Link>
                  <p className="text-xs text-gray-500">{bn(o.itemCount)}টি পণ্য</p>
                </td>
                <td className="px-4 py-3">{o.customer?.name}<a href={`tel:${o.customer?.phone}`} className="block text-xs text-brand">{o.customer?.phone}</a></td>
                <td className="max-w-[260px] px-4 py-3">
                  <p className="font-semibold text-gray-900">{o.customer?.address}</p>
                  <p className="line-clamp-2 text-xs text-gray-600">থানা/শহর: {o.customer?.city || <span className="text-red-600">নেই</span>}</p>
                </td>
                <td className="px-4 py-3 text-gray-600">{bnDate(o.createdAt, true)}</td>
                <td className="px-4 py-3 font-semibold">{taka(o.total)}</td>
                <td className="px-4 py-3"><p className="mb-1 text-xs text-gray-600">{PAYMENT_METHOD[o.paymentMethod]}</p><PaymentBadge status={o.paymentStatus} /></td>
                <td className="px-4 py-3"><OrderQuickStatus id={o._id} status={o.status} /></td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/orders/${o._id}`} className="btn-outline px-3 py-1.5 text-xs"><Pencil className="h-3.5 w-3.5" /> খুলুন</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
