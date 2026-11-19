"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import type { SiteSettings } from "@/lib/settings-types";
import { cartTotal, useCart } from "@/lib/cart";
import { bn, img, taka } from "@/lib/format";

type Props = { delivery: SiteSettings["delivery"]; payment: SiteSettings["payment"] };

export function CheckoutForm({ delivery, payment }: Props) {
  const router = useRouter();
  const { items, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    // গ্রাহক ফর্ম পূরণ করার সময়েই সার্ভার চালু করে রাখা আর সফল পেজ আগে থেকে আনা — বাটনে চাপলে দ্রুত হয়
    fetch("/api/orders", { cache: "no-store" }).catch(() => {});
    router.prefetch("/order-success");
  }, [router]);

  const methods = [
    payment.cod && { id: "cod", label: "ক্যাশ অন ডেলিভারি", info: "পণ্য হাতে পেয়ে টাকা দিন" },
    payment.bkash.enabled && { id: "bkash", label: "বিকাশ", info: `${payment.bkash.number} (${payment.bkash.type}) নম্বরে সেন্ড মানি করুন` },
    payment.nagad.enabled && { id: "nagad", label: "নগদ", info: `${payment.nagad.number} (${payment.nagad.type}) নম্বরে সেন্ড মানি করুন` },
  ].filter(Boolean) as { id: "cod" | "bkash" | "nagad"; label: string; info: string }[];

  const [f, setF] = useState({ name: "", phone: "", address: "", city: "", note: "", paymentNumber: "", transactionId: "" });
  const [zone, setZone] = useState<"inside" | "outside">("inside");
  const [method, setMethod] = useState<"cod" | "bkash" | "nagad">(methods[0]?.id ?? "cod");
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const subtotal = cartTotal(items);
  const charge = delivery.freeShippingMin > 0 && subtotal >= delivery.freeShippingMin ? 0 : zone === "inside" ? delivery.insideDhaka : delivery.outsideDhaka;
  const discount = applied?.discount ?? 0;
  const total = Math.max(0, subtotal - discount + charge);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    setApplied(null);
  }, [subtotal]);

  // চেকআউট শুরু — একবারই পাঠানো হয়
  const started = useRef(false);
  useEffect(() => {
    if (!mounted || started.current || items.length === 0) return;
    started.current = true;
    track("InitiateCheckout", { value: subtotal, items: items.map((i) => ({ id: i.productId, name: i.name, price: i.price, quantity: i.quantity })) });
  }, [mounted, items, subtotal]);

  if (!mounted) return <div className="container-x min-h-[40vh] py-8" />;
  if (done)
    return (
      <div className="container-x flex min-h-[50vh] flex-col items-center justify-center gap-4" role="status">
        <LoaderCircle className="h-12 w-12 animate-spin text-brand" />
        <p className="text-lg font-semibold text-gray-800">আপনার অর্ডার নিশ্চিত হচ্ছে...</p>
      </div>
    );
  if (items.length === 0)
    return (
      <div className="container-x py-16 text-center">
        <h1 className="font-serif text-2xl font-bold">কার্ট খালি</h1>
        <Link href="/shop" className="btn-primary mt-6">কেনাকাটা শুরু করুন</Link>
      </div>
    );

  async function applyCoupon() {
    setCouponMsg("");
    const r = await fetch("/api/coupons/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: coupon, subtotal }) });
    const j = await r.json();
    if (r.ok) {
      setApplied(j);
      setCouponMsg(`কুপন যুক্ত হয়েছে: ${taka(j.discount)} ছাড়`);
    } else {
      setApplied(null);
      setCouponMsg(j.error);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const r = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...f,
        deliveryZone: zone,
        paymentMethod: method,
        couponCode: applied?.code ?? "",
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, size: i.size ?? "", color: i.color ?? "" })),
      }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      setBusy(false);
      setError(j.error || "অর্ডার করা যায়নি, আবার চেষ্টা করুন");
      return;
    }
    // সফল পেজে Purchase ইভেন্টের জন্য তথ্য রাখা
    try {
      sessionStorage.setItem(
        "kh_purchase",
        JSON.stringify({ orderNumber: j.orderNumber, total: j.total, items: items.map((i) => ({ id: i.productId, name: i.name, price: i.price, quantity: i.quantity })) })
      );
    } catch {}
    setDone(true);
    router.replace(`/order-success?order=${encodeURIComponent(j.orderNumber)}`);
    clear();
  }

  const current = methods.find((m) => m.id === method);

  return (
    <form onSubmit={submit} className="container-x grid gap-6 py-6 md:py-8 lg:grid-cols-[1fr_400px]">
      {busy && (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-4 bg-white/85 backdrop-blur-sm" role="status" aria-live="polite">
          <LoaderCircle className="h-12 w-12 animate-spin text-brand" />
          <p className="text-lg font-semibold text-gray-800">আপনার অর্ডার নিশ্চিত হচ্ছে...</p>
        </div>
      )}
      <div className="space-y-5">
        <h1 className="font-serif text-2xl font-bold md:text-3xl">চেকআউট</h1>
        <section className="rounded-xl bg-white p-5 shadow-card">
          <h2 className="mb-4 font-semibold">ডেলিভারির তথ্য</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">আপনার নাম *</label><input className="input" required value={f.name} onChange={set("name")} /></div>
            <div><label className="label">মোবাইল নম্বর *</label><input className="input" required inputMode="tel" placeholder="01XXXXXXXXX" value={f.phone} onChange={set("phone")} /></div>
            <div className="sm:col-span-2"><label className="label">বিভাগ/জেলা লিখুন *</label><textarea className="input" rows={2} required value={f.address} onChange={set("address")} /></div>
            <div className="sm:col-span-2"><label className="label">থানা/ নিজ শহর লিখুন *</label><input className="input" required value={f.city} onChange={set("city")} /></div>
            <div className="sm:col-span-2"><label className="label">বিশেষ নির্দেশনা (ঐচ্ছিক)</label><input className="input" value={f.note} onChange={set("note")} /></div>
          </div>
        </section>
        <section className="rounded-xl bg-white p-5 shadow-card">
          <h2 className="mb-4 font-semibold">ডেলিভারি এলাকা</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {(["inside", "outside"] as const).map((z) => (
              <label key={z} className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 ${zone === z ? "border-brand bg-brand-soft" : "border-gray-200"}`}>
                <span className="flex items-center gap-2">
                  <input type="radio" checked={zone === z} onChange={() => setZone(z)} className="accent-brand" />
                  {z === "inside" ? delivery.insideLabel : delivery.outsideLabel}
                </span>
                <span className="font-semibold">{taka(z === "inside" ? delivery.insideDhaka : delivery.outsideDhaka)}</span>
              </label>
            ))}
          </div>
          {delivery.freeShippingMin > 0 && <p className="mt-3 text-xs text-gray-500">{taka(delivery.freeShippingMin)} বা তার বেশি অর্ডারে ডেলিভারি ফ্রি।</p>}
        </section>
        <section className="rounded-xl bg-white p-5 shadow-card">
          <h2 className="mb-4 font-semibold">পেমেন্ট পদ্ধতি</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {methods.map((m) => (
              <label key={m.id} className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 ${method === m.id ? "border-brand bg-brand-soft" : "border-gray-200"}`}>
                <input type="radio" checked={method === m.id} onChange={() => setMethod(m.id)} className="accent-brand" />
                {m.label}
              </label>
            ))}
          </div>
          {current && <p className="mt-3 text-sm text-gray-600">{current.info}</p>}
          {method !== "cod" && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 sm:col-span-2">
                মোট {taka(total)} টাকা সেন্ড মানি করে নিচে আপনার নম্বর ও ট্রানজেকশন আইডি দিন।
              </p>
              <div><label className="label">যে নম্বর থেকে পাঠিয়েছেন</label><input className="input" value={f.paymentNumber} onChange={set("paymentNumber")} /></div>
              <div><label className="label">ট্রানজেকশন আইডি *</label><input className="input" required value={f.transactionId} onChange={set("transactionId")} /></div>
            </div>
          )}
        </section>
      </div>

      <aside className="h-fit space-y-4 rounded-xl bg-white p-5 shadow-card lg:sticky lg:top-4 lg:mt-12">
        <h2 className="font-semibold">আপনার অর্ডার</h2>
        <div className="max-h-72 space-y-3 overflow-y-auto">
          {items.map((i) => (
            <div key={i.key} className="flex gap-3 text-sm">
              <span className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F1F0EC]">
                {i.image && <img src={img(i.image, 120)} alt="" className="h-full w-full object-cover" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-1">{i.name}</p>
                <p className="text-xs text-gray-500">{bn(i.quantity)} × {taka(i.price)} {[i.size, i.color].filter(Boolean).join(" · ")}</p>
              </div>
              <span className="font-semibold">{taka(i.price * i.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input className="input" placeholder="কুপন কোড" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
          <button type="button" onClick={applyCoupon} disabled={!coupon} className="btn-outline shrink-0">প্রয়োগ</button>
        </div>
        {couponMsg && <p className={`text-xs ${applied ? "text-emerald-700" : "text-red-600"}`}>{couponMsg}</p>}
        <div className="space-y-2 border-t pt-4 text-sm">
          <div className="flex justify-between"><span>সাবটোটাল</span><span>{taka(subtotal)}</span></div>
          <div className="flex justify-between"><span>ডেলিভারি চার্জ</span><span>{charge === 0 ? "ফ্রি" : taka(charge)}</span></div>
          {discount > 0 && <div className="flex justify-between text-emerald-700"><span>ছাড়</span><span>-{taka(discount)}</span></div>}
          <div className="flex justify-between border-t pt-3 text-base font-bold"><span>মোট</span><span className="text-sale">{taka(total)}</span></div>
        </div>
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button disabled={busy || methods.length === 0} className="btn-primary h-12 w-full text-base">
          {busy && <LoaderCircle className="h-5 w-5 animate-spin" />} অর্ডার নিশ্চিত করুন
        </button>
      </aside>
    </form>
  );
}
