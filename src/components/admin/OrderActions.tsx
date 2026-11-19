"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash, Truck } from "lucide-react";
import { api } from "./api";
import { Field, Modal, Spinner } from "./ui";
import { useToast } from "@/components/Toast";
import { ORDER_STATUS, VOID_STATUSES, taka } from "@/lib/format";

type Customer = { name: string; phone: string; email?: string; address: string; city?: string; note?: string };

type Props = {
  id: string;
  status: string;
  paymentStatus: string;
  courier: { name?: string; trackingId?: string; consignmentId?: string };
  adminNote: string;
  steadfastReady: boolean;
  customer: Customer;
  deliveryZone: "inside" | "outside";
  deliveryCharge: number;
  discount: number;
  subtotal: number;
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
  const [edit, setEdit] = useState<null | { customer: Customer; deliveryZone: "inside" | "outside"; deliveryCharge: number; discount: number }>(null);

  async function run(key: string, fn: () => Promise<unknown>, msg = "আপডেট হয়েছে") {
    setBusy(key);
    try {
      await fn();
      toast(msg);
      router.refresh();
      return true;
    } catch (e) {
      toast((e as Error).message, true);
      return false;
    } finally {
      setBusy(null);
    }
  }
  const patch = (data: unknown) => api(`/api/admin/orders/${p.id}`, "PATCH", data);
  const willVoid = VOID_STATUSES.includes(status) && !VOID_STATUSES.includes(p.status);

  return (
    <div className="space-y-5">
      <section className="card p-5">
        <h2 className="mb-1 font-semibold">অর্ডারের অবস্থা বদলান</h2>
        <p className="mb-3 text-xs text-gray-500">একটা বেছে নিয়ে নিচের বাটনে চাপুন</p>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(ORDER_STATUS).map(([k, v]) => (
            <button
              key={k}
              type="button"
              title={v.hint}
              onClick={() => setStatus(k)}
              className={`rounded-lg border-2 px-3 py-2 text-left text-sm font-semibold transition ${
                status === k ? "border-brand bg-brand text-white" : "border-gray-200 hover:border-brand/40"
              }`}
            >
              {v.label}
              {k === p.status && <span className={`block text-[10px] font-normal ${status === k ? "text-white/80" : "text-gray-500"}`}>বর্তমান</span>}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-gray-600">{ORDER_STATUS[status]?.hint}</p>
        <input className="input mt-3" placeholder="নোট (ঐচ্ছিক), যেমন: গ্রাহক ফোন ধরেনি" value={note} onChange={(e) => setNote(e.target.value)} />
        {willVoid && <p className="mt-2 text-xs text-amber-700">এই অর্ডারের পণ্যগুলোর স্টক আবার ফেরত যোগ হবে।</p>}
        <button
          className="btn-primary mt-3 w-full"
          disabled={busy !== null || (status === p.status && !note)}
          onClick={() => run("status", () => patch({ status, statusNote: note }).then(() => setNote("")), "অবস্থা আপডেট হয়েছে")}
        >
          {busy === "status" && <Spinner />} অবস্থা সেভ করুন
        </button>
      </section>

      <section className="card p-5">
        <h2 className="mb-1 font-semibold">অর্ডারের তথ্য</h2>
        <p className="mb-3 text-xs text-gray-500">গ্রাহকের নাম, মোবাইল, জেলা, থানা, ডেলিভারি চার্জ বা ছাড় ভুল থাকলে ঠিক করুন</p>
        <button
          className="btn-outline w-full"
          onClick={() => setEdit({ customer: { ...p.customer, email: p.customer.email ?? "", city: p.customer.city ?? "", note: p.customer.note ?? "" }, deliveryZone: p.deliveryZone, deliveryCharge: p.deliveryCharge, discount: p.discount })}
        >
          <Pencil className="h-4 w-4" /> অর্ডার এডিট করুন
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

      <section className="card border-red-200 p-5">
        <h2 className="mb-1 font-semibold text-red-700">অর্ডার ডিলিট</h2>
        <p className="mb-3 text-xs text-gray-500">ভুল বা পরীক্ষামূলক অর্ডার স্থায়ীভাবে মুছে ফেলুন। বাতিল না হওয়া অর্ডারের স্টক ফেরত যোগ হবে।</p>
        <button
          className="btn w-full border border-red-300 bg-white text-red-600 hover:bg-red-50"
          disabled={busy !== null}
          onClick={async () => {
            if (!confirm("এই অর্ডারটি স্থায়ীভাবে ডিলিট করবেন? এটি আর ফেরত আনা যাবে না।")) return;
            setBusy("delete");
            try {
              await api(`/api/admin/orders/${p.id}`, "DELETE");
              toast("অর্ডার ডিলিট হয়েছে");
              router.push("/admin/orders");
              router.refresh();
            } catch (e) {
              toast((e as Error).message, true);
              setBusy(null);
            }
          }}
        >
          {busy === "delete" ? <Spinner /> : <Trash className="h-4 w-4" />} অর্ডার ডিলিট করুন
        </button>
      </section>

      {edit && (
        <Modal title="অর্ডার এডিট করুন" onClose={() => setEdit(null)} wide>
          <form
            className="space-y-5"
            onSubmit={async (e) => {
              e.preventDefault();
              const done = await run("edit", () => patch(edit), "অর্ডারের তথ্য সেভ হয়েছে");
              if (done) setEdit(null);
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="গ্রাহকের নাম *"><input className="input" required value={edit.customer.name} onChange={(e) => setEdit({ ...edit, customer: { ...edit.customer, name: e.target.value } })} /></Field>
              <Field label="মোবাইল নম্বর *"><input className="input" required value={edit.customer.phone} onChange={(e) => setEdit({ ...edit, customer: { ...edit.customer, phone: e.target.value } })} /></Field>
              <Field label="বিভাগ/জেলা *" className="sm:col-span-2"><textarea className="input" rows={2} required value={edit.customer.address} onChange={(e) => setEdit({ ...edit, customer: { ...edit.customer, address: e.target.value } })} /></Field>
              <Field label="থানা/ নিজ শহর">
                <input className="input" value={edit.customer.city} onChange={(e) => setEdit({ ...edit, customer: { ...edit.customer, city: e.target.value } })} />
              </Field>
              <Field label="ইমেইল"><input className="input" type="email" value={edit.customer.email} onChange={(e) => setEdit({ ...edit, customer: { ...edit.customer, email: e.target.value } })} /></Field>
              <Field label="গ্রাহকের নির্দেশনা" className="sm:col-span-2"><input className="input" value={edit.customer.note} onChange={(e) => setEdit({ ...edit, customer: { ...edit.customer, note: e.target.value } })} /></Field>
              <Field label="ডেলিভারি এলাকা">
                <select className="input" value={edit.deliveryZone} onChange={(e) => setEdit({ ...edit, deliveryZone: e.target.value as "inside" | "outside" })}>
                  <option value="inside">ঢাকার ভেতরে</option>
                  <option value="outside">ঢাকার বাইরে</option>
                </select>
              </Field>
              <Field label="ডেলিভারি চার্জ (৳)"><input className="input" type="number" min={0} value={edit.deliveryCharge} onChange={(e) => setEdit({ ...edit, deliveryCharge: Number(e.target.value) || 0 })} /></Field>
              <Field label="ছাড় (৳)"><input className="input" type="number" min={0} value={edit.discount} onChange={(e) => setEdit({ ...edit, discount: Number(e.target.value) || 0 })} /></Field>
              <div className="flex items-end">
                <p className="w-full rounded-lg bg-brand-soft p-3 text-sm">
                  নতুন মোট: <b>{taka(Math.max(0, p.subtotal - Math.min(edit.discount, p.subtotal) + edit.deliveryCharge))}</b>
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t pt-4">
              <button type="button" className="btn-outline" onClick={() => setEdit(null)}>বাতিল</button>
              <button className="btn-primary" disabled={busy !== null}>{busy === "edit" && <Spinner />} সেভ করুন</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
