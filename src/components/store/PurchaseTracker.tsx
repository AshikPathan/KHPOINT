"use client";
import { useEffect } from "react";
import { track } from "@/lib/track";
import type { TrackItem } from "@/lib/track-shared";

/** অর্ডার সফল হলে Purchase ইভেন্ট (Pixel + GTM)। সার্ভারের Conversions API একই event_id দিয়ে আগেই পাঠিয়েছে। */
export function PurchaseTracker({ orderNumber }: { orderNumber: string }) {
  useEffect(() => {
    let data: { orderNumber: string; total: number; items: TrackItem[] } | null = null;
    try {
      data = JSON.parse(sessionStorage.getItem("kh_purchase") ?? "null");
    } catch {}
    if (!data || data.orderNumber !== orderNumber) return;
    try {
      sessionStorage.removeItem("kh_purchase");
    } catch {}
    track("Purchase", { value: data.total, orderId: orderNumber, items: data.items }, { eventId: `purchase_${orderNumber}`, skipServer: true });
  }, [orderNumber]);
  return null;
}
