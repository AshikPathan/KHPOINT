"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { OrderSuccessView } from "@/components/store/OrderSuccessView";

// আগে থেকে তৈরি থাকা পেজ — অর্ডারের পর সাথে সাথে খোলে
function Inner() {
  const order = (useSearchParams().get("order") ?? "").replace(/[^A-Za-z0-9-]/g, "").slice(0, 20);
  return <OrderSuccessView orderNumber={order} />;
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<OrderSuccessView orderNumber="" />}>
      <Inner />
    </Suspense>
  );
}
