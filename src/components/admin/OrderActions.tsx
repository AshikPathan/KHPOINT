"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Truck } from "lucide-react";
import { api } from "./api";
import { Spinner } from "./ui";
import { useToast } from "@/components/Toast";
import { ORDER_STATUS } from "@/lib/format";

type Props = {
  id: string;
  status: string;
  paymentStatus: string;
  courier: { name?: string; trackingId?: string; consignmentId?: string };
  adminNote: string;
  steadfastReady: boolean;
};

export function OrderActions(p: Props) {
  const router = useRouter();
  const toast = useToast();
  const [status, setStatus] = useState(p.status);
  const [note, setNote] = useState("");
  const [payment, setPayment] = useState(p.paymentStatus);
  const [courier, setCourier] = useState({ name: p.courier.name ?? "", trackingId: p.courier.trackingId ?? "" });
  const [adminNote, setAdminNote] = useState(p.adminNote);
  const [busy, setBusy] = useState<string | null>(null);

  async function run(key: string, fn: () => Promise<unknown>, msg = "আপডেট হয়েছে") {
    setBusy(key);
    try {
      await fn();
      toast(msg);
      router.refresh();
    } catch (e) {
      toast((e as Error).message, true);
    }
    setBusy(null);
  }
  const patch = (data: unknown) => api(`/api/admin/orders/${p.id}`, "PATCH", data);

  return (
    <div className="space-y-5">
      <section className="card p-5">
        <h2 className="mb-3 font-semibold">অর্ডারের অবস্থা</h2>
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
          {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <input className="input mt-2" placeholder="নোট (ঐচ্ছিক)" value={note} onChange={(e) => setNote(e.target.value)} />
        {status === "cancelled" && p.status !== "cancelled" && <p className="mt-2 text-xs text-amber-700">বাতিল করলে পণ্যের স্টক আবার ফেরত যোগ হবে।</p>}
        <button className="btn-primary mt-3 w-full" disabled={busy !== null || (status === p.status && !note)} onClick={() => run("status", () => patch({ status, statusNote: note }).then(() => setNote("")))}>
          {busy === "status" && <Spinner />} অবস্থা আপডেট করুন
        </button>
      </section>

      <section className="card p-5">
        <h2 className="mb-3 font-semibold">পেমেন্ট</h2>
        <div className="flex gap-2">
          <select className="input" value={payment} onChange={(e) => setPayment(e.target.value)}>
            <option value="unpaid">আনপেইড</option>
            <option value="paid">পেইড</option>
          </select>
          <button className="btn-outline shrink-0" disabled={busy !== null || payment === p.paymentStatus} onClick={() => run("pay", () => patch({ paymentStatus: payment }))}>
            {busy === "pay" && <Spinner />} সেভ
          </button>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="mb-3 flex items-center gap-2 font-semibold"><Truck className="h-4 w-4" /> কুরিয়ার</h2>
        {p.steadfastReady && !p.courier.consignmentId && (
          <button className="btn-primary mb-3 w-full" disabled={busy !== null} onClick={() => run("sf", () => api(`/api/admin/orders/${p.id}/steadfast`, "POST"), "Steadfast-এ পাঠানো হয়েছে")}>
            {busy === "sf" && <Spinner />} Steadfast-এ পাঠান
          </button>
        )}
        {p.courier.consignmentId && <p className="mb-3 text-xs text-gray-500">কনসাইনমেন্ট আইডি: {p.courier.consignmentId}</p>}
        <div className="space-y-2">
          <input className="input" placeholder="কুরিয়ারের নাম (যেমন Pathao)" value={courier.name} onChange={(e) => setCourier({ ...courier, name: e.target.value })} />
          <input className="input" placeholder="ট্র্যাকিং কোড" value={courier.trackingId} onChange={(e) => setCourier({ ...courier, trackingId: e.target.value })} />
          <button className="btn-outline w-full" disabled={busy !== null} onClick={() => run("courier", () => patch({ courier }))}>
            {busy === "courier" && <Spinner />} কুরিয়ারের তথ্য সেভ করুন
          </button>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="mb-3 font-semibold">ভেতরের নোট</h2>
        <textarea className="input" rows={3} placeholder="শুধু অ্যাডমিনরা দেখবে" value={adminNote} onChange={(e) => setAdminNote(e.target.value)} />
        <button className="btn-outline mt-2 w-full" disabled={busy !== null || adminNote === p.adminNote} onClick={() => run("note", () => patch({ adminNote }))}>
          {busy === "note" && <Spinner />} নোট সেভ করুন
        </button>
      </section>
    </div>
  );
}
