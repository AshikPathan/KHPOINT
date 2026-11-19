"use client";
import { useState } from "react";
import { Check, LoaderCircle, PackageSearch } from "lucide-react";
import { bn, bnDate, ORDER_STATUS, taka } from "@/lib/format";

type Result = {
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  items: { name: string; quantity: number; price: number }[];
  history: { status: string; note?: string; at: string }[];
  courier: { name: string; trackingId?: string } | null;
};

const STEPS = ["pending", "confirmed", "processing", "shipped", "delivered"];

export function TrackOrder() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [res, setRes] = useState<Result | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setRes(null);
    const r = await fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderNumber, phone }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (r.ok) setRes(j);
    else setError(j.error || "পাওয়া যায়নি");
  }

  const stepIndex = res ? STEPS.indexOf(res.status) : -1;

  return (
    <div className="container-x py-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-serif text-2xl font-bold md:text-3xl">অর্ডার ট্র্যাক করুন</h1>
        <p className="mt-1 text-sm text-gray-600">অর্ডার নম্বর ও যে মোবাইল নম্বর দিয়ে অর্ডার করেছেন তা দিন।</p>
        <form onSubmit={submit} className="mt-5 grid gap-3 rounded-xl bg-white p-5 shadow-card sm:grid-cols-[1fr_1fr_auto]">
          <input className="input" placeholder="অর্ডার নম্বর (যেমন KH1001)" required value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} />
          <input className="input" placeholder="মোবাইল নম্বর" required value={phone} onChange={(e) => setPhone(e.target.value)} />
          <button className="btn-primary" disabled={busy}>
            {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <PackageSearch className="h-4 w-4" />} খুঁজুন
          </button>
        </form>
        {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {res && (
          <div className="mt-5 rounded-xl bg-white p-5 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">অর্ডার #{res.orderNumber}</p>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${ORDER_STATUS[res.status]?.color}`}>{ORDER_STATUS[res.status]?.label}</span>
            </div>
            <p className="text-sm text-gray-500">{bnDate(res.createdAt, true)}</p>
            {STEPS.includes(res.status) && (
              <div className="mt-6 flex items-center">
                {STEPS.map((s, i) => (
                  <div key={s} className="flex flex-1 items-center last:flex-none">
                    <div className="flex flex-col items-center">
                      <span className={`flex h-8 w-8 items-center justify-center rounded-full ${i <= stepIndex ? "bg-brand text-white" : "bg-gray-200 text-gray-500"}`}>
                        {i <= stepIndex ? <Check className="h-4 w-4" /> : bn(i + 1)}
                      </span>
                      <span className="mt-1 text-center text-[11px] sm:text-xs">{ORDER_STATUS[s].label}</span>
                    </div>
                    {i < STEPS.length - 1 && <div className={`mx-1 mb-5 h-0.5 flex-1 ${i < stepIndex ? "bg-brand" : "bg-gray-200"}`} />}
                  </div>
                ))}
              </div>
            )}
            {res.courier && (
              <p className="mt-5 rounded-lg bg-brand-soft p-3 text-sm">
                কুরিয়ার: {res.courier.name} {res.courier.trackingId && `— ট্র্যাকিং কোড: ${res.courier.trackingId}`}
              </p>
            )}
            <div className="mt-5 space-y-2 border-t pt-4 text-sm">
              {res.items.map((i, k) => (
                <div key={k} className="flex justify-between gap-3"><span>{i.name} × {bn(i.quantity)}</span><span>{taka(i.price * i.quantity)}</span></div>
              ))}
              <div className="flex justify-between border-t pt-2 font-bold"><span>মোট</span><span>{taka(res.total)}</span></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
