"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ImageOff, Minus, Plus, ShoppingCart, Trash } from "lucide-react";
import { cartTotal, useCart } from "@/lib/cart";
import { bn, img, taka } from "@/lib/format";

export function CartView({ freeShippingMin }: { freeShippingMin: number }) {
  const { items, setQty, remove } = useCart();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="container-x min-h-[40vh] py-8" />;

  if (items.length === 0)
    return (
      <div className="container-x py-16 text-center">
        <ShoppingCart className="mx-auto h-14 w-14 text-gray-300" />
        <h1 className="mt-4 font-serif text-2xl font-bold">আপনার কার্ট খালি</h1>
        <Link href="/shop" className="btn-primary mt-6">কেনাকাটা শুরু করুন</Link>
      </div>
    );

  const subtotal = cartTotal(items);
  const remaining = freeShippingMin > 0 ? freeShippingMin - subtotal : 0;

  return (
    <div className="container-x py-6 md:py-8">
      <h1 className="mb-5 font-serif text-2xl font-bold md:text-3xl">শপিং কার্ট</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          {items.map((i) => (
            <div key={i.key} className="flex gap-4 rounded-xl bg-white p-3 shadow-card">
              <Link href={`/product/${i.slug}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-[#F1F0EC]">
                {i.image ? <img src={img(i.image, 200)} alt={i.name} className="h-full w-full object-cover" /> : <ImageOff className="m-auto mt-8 h-8 w-8 text-gray-300" />}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <Link href={`/product/${i.slug}`} className="line-clamp-2 font-medium hover:text-brand">{i.name}</Link>
                <p className="text-xs text-gray-500">
                  {[i.size && `সাইজ: ${i.size}`, i.color && `রং: ${i.color}`].filter(Boolean).join(" · ")}
                </p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                  <div className="flex items-center rounded-lg border border-gray-300">
                    <button className="p-2" onClick={() => setQty(i.key, i.quantity - 1)} aria-label="কমান"><Minus className="h-3.5 w-3.5" /></button>
                    <span className="w-8 text-center text-sm font-semibold">{bn(i.quantity)}</span>
                    <button className="p-2" onClick={() => setQty(i.key, i.quantity + 1)} aria-label="বাড়ান"><Plus className="h-3.5 w-3.5" /></button>
                  </div>
                  <span className="font-bold text-sale">{taka(i.price * i.quantity)}</span>
                  <button onClick={() => remove(i.key)} className="p-2 text-gray-400 hover:text-red-600" aria-label="সরান">
                    <Trash className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="h-fit rounded-xl bg-white p-5 shadow-card">
          <h2 className="mb-4 font-semibold">অর্ডারের সারাংশ</h2>
          <div className="flex justify-between text-sm"><span>সাবটোটাল</span><span className="font-semibold">{taka(subtotal)}</span></div>
          <p className="mt-2 text-xs text-gray-500">ডেলিভারি চার্জ চেকআউটে হিসাব হবে</p>
          {remaining > 0 && (
            <p className="mt-3 rounded-lg bg-brand-soft p-3 text-sm text-brand">
              আর {taka(remaining)} টাকার পণ্য কিনলে ডেলিভারি ফ্রি!
            </p>
          )}
          <Link href="/checkout" className="btn-primary mt-5 h-12 w-full">চেকআউট করুন</Link>
          <Link href="/shop" className="mt-3 block text-center text-sm text-gray-600 hover:text-brand">আরও কেনাকাটা করুন</Link>
        </div>
      </div>
    </div>
  );
}
