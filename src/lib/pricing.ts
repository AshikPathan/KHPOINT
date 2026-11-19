import type { SiteSettings } from "./settings-types";

export type CouponLike = {
  type: string;
  value: number;
  minOrder?: number | null;
  maxDiscount?: number | null;
  usageLimit?: number | null;
  usedCount?: number | null;
  expiresAt?: Date | string | null;
  isActive?: boolean | null;
};

export function couponDiscount(c: CouponLike, subtotal: number): { discount: number; error?: string } {
  if (!c.isActive) return { discount: 0, error: "এই কুপনটি এখন চালু নেই" };
  if (c.expiresAt && new Date(c.expiresAt) < new Date()) return { discount: 0, error: "কুপনের মেয়াদ শেষ" };
  if (c.usageLimit && (c.usedCount ?? 0) >= c.usageLimit) return { discount: 0, error: "কুপনের ব্যবহারের সীমা শেষ" };
  if (c.minOrder && subtotal < c.minOrder) return { discount: 0, error: `কমপক্ষে ৳${c.minOrder} টাকার অর্ডারে এই কুপন চলবে` };
  let d = c.type === "percent" ? (subtotal * c.value) / 100 : c.value;
  if (c.type === "percent" && c.maxDiscount) d = Math.min(d, c.maxDiscount);
  return { discount: Math.min(Math.round(d), subtotal) };
}

export function deliveryCharge(s: SiteSettings, zone: "inside" | "outside", subtotal: number): number {
  if (s.delivery.freeShippingMin > 0 && subtotal >= s.delivery.freeShippingMin) return 0;
  return zone === "inside" ? s.delivery.insideDhaka : s.delivery.outsideDhaka;
}
