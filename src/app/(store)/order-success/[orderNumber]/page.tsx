import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { PurchaseTracker } from "@/components/store/PurchaseTracker";

export const metadata = { title: "অর্ডার সফল হয়েছে", robots: { index: false } };

export default async function OrderSuccess({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  return (
    <div className="container-x py-16">
      <PurchaseTracker orderNumber={decodeURIComponent(orderNumber)} />
      <div className="mx-auto max-w-lg rounded-2xl bg-white p-8 text-center shadow-card">
        <CircleCheck className="mx-auto h-16 w-16 text-emerald-600" />
        <h1 className="mt-4 font-serif text-2xl font-bold">ধন্যবাদ! আপনার অর্ডার গ্রহণ করা হয়েছে</h1>
        <p className="mt-3 text-gray-600">আপনার অর্ডার নম্বর</p>
        <p className="mt-1 text-2xl font-bold tracking-wider text-brand">{decodeURIComponent(orderNumber)}</p>
        <p className="mt-4 text-sm text-gray-600">শীঘ্রই আমরা আপনার সাথে ফোনে যোগাযোগ করে অর্ডারটি নিশ্চিত করব।</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/track-order" className="btn-outline">অর্ডার ট্র্যাক করুন</Link>
          <Link href="/shop" className="btn-primary">আরও কেনাকাটা করুন</Link>
        </div>
      </div>
    </div>
  );
}
