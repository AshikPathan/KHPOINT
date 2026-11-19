const bnNumber = new Intl.NumberFormat("bn-BD");

export function bn(n: number | string | undefined | null): string {
  const v = typeof n === "string" ? Number(n) : n ?? 0;
  return bnNumber.format(Number.isFinite(v) ? v : 0);
}

export function taka(n: number | undefined | null): string {
  return "৳" + bn(Math.round(n ?? 0));
}

export function bnDate(d: string | Date | undefined | null, withTime = false): string {
  if (!d) return "";
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleString("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
    timeZone: "Asia/Dhaka",
  });
}

export function discountPercent(price: number, salePrice?: number | null): number {
  if (!salePrice || salePrice <= 0 || salePrice >= price) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}

export function finalPrice(p: { price: number; salePrice?: number | null }): number {
  return p.salePrice && p.salePrice > 0 && p.salePrice < p.price ? p.salePrice : p.price;
}

/** বাংলা অক্ষর রেখে URL-এর উপযোগী slug তৈরি */
export function slugify(input: string): string {
  return input
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Cloudinary ছবির URL-এ আকার ও ফরম্যাট অপ্টিমাইজেশন যোগ করা */
export function img(url: string | undefined | null, width?: number): string {
  if (!url) return "";
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  const t = ["f_auto", "q_auto", width ? `w_${width}` : null, width ? "c_limit" : null].filter(Boolean).join(",");
  return url.replace("/upload/", `/upload/${t}/`);
}

export const ORDER_STATUS: Record<string, { label: string; color: string }> = {
  pending: { label: "পেন্ডিং", color: "bg-amber-100 text-amber-800" },
  confirmed: { label: "কনফার্মড", color: "bg-blue-100 text-blue-800" },
  shipped: { label: "শিপড", color: "bg-violet-100 text-violet-800" },
  delivered: { label: "ডেলিভারড", color: "bg-emerald-100 text-emerald-800" },
  cancelled: { label: "বাতিল", color: "bg-red-100 text-red-700" },
};

export const PAYMENT_METHOD: Record<string, string> = {
  cod: "ক্যাশ অন ডেলিভারি",
  bkash: "বিকাশ",
  nagad: "নগদ",
};
