"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { PackagePlus, Trash } from "lucide-react";
import { api } from "./api";
import { Spinner } from "./ui";
import { useToast } from "@/components/Toast";
import { bn } from "@/lib/format";

export function DemoData({ products, banners, total }: { products: number; banners: number; total: number }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState<"add" | "del" | null>(null);
  const hasDemo = products + banners > 0;

  async function run(kind: "add" | "del") {
    if (kind === "del" && !confirm("সব নমুনা পণ্য ও নমুনা ব্যানার মুছে ফেলবেন? আপনার নিজের যোগ করা কিছু মুছবে না।")) return;
    setBusy(kind);
    try {
      const r = await api<{ products: number; banners: number }>("/api/admin/demo", kind === "add" ? "POST" : "DELETE");
      toast(kind === "add" ? `${bn(r.products)}টি পণ্য ও ${bn(r.banners)}টি ব্যানার যোগ হয়েছে` : `${bn(r.products)}টি পণ্য ও ${bn(r.banners)}টি ব্যানার মুছে ফেলা হয়েছে`);
      router.refresh();
    } catch (e) {
      toast((e as Error).message, true);
    }
    setBusy(null);
  }

  if (!hasDemo && total >= 30) return null;
  return (
    <div className="card mt-6 flex flex-col gap-4 border-brand/20 bg-brand-soft/50 p-5 md:flex-row md:items-center">
      <PackagePlus className="h-10 w-10 shrink-0 text-brand" />
      <div className="flex-1">
        <h2 className="font-semibold">{hasDemo ? "নমুনা পণ্য ও ব্যানার চালু আছে" : "নমুনা পণ্য ও ব্যানার দিয়ে সাইট সাজান"}</h2>
        <p className="mt-1 text-sm text-gray-600">
          {hasDemo
            ? `এখন ${bn(products)}টি নমুনা পণ্য ও ${bn(banners)}টি নমুনা ব্যানার আছে। আসল অর্ডার নেওয়ার আগে নিজের পণ্য যোগ করে এগুলো মুছে দিন — অথবা পণ্যগুলো এডিট করে নিজের ছবি, দাম ও তথ্য বসান।`
            : "এক ক্লিকে ২৫টি নমুনা পণ্য (হেডলাইন, বিবরণ, উপকারিতা, স্পেসিফিকেশনসহ), বড় ব্যানার ও ৩টি প্রচার ব্যানার যোগ হবে। সব পরে এডিট বা মুছে ফেলা যাবে।"}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        {products < 25 && (
          <button className="btn-primary" disabled={busy !== null} onClick={() => run("add")}>
            {busy === "add" ? <Spinner /> : <PackagePlus className="h-4 w-4" />} নমুনা যোগ করুন
          </button>
        )}
        {hasDemo && (
          <button className="btn-outline text-red-600" disabled={busy !== null} onClick={() => run("del")}>
            {busy === "del" ? <Spinner /> : <Trash className="h-4 w-4" />} নমুনা মুছুন
          </button>
        )}
      </div>
    </div>
  );
}
