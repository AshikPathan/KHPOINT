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

export const ORDER_STATUS: Record<string, { label: string; color: string; hint: string }> = {
  pending: { label: "পেন্ডিং", color: "bg-amber-100 text-amber-800", hint: "নতুন অর্ডার, এখনও নিশ্চিত করা হয়নি" },
  confirmed: { label: "কনফার্মড", color: "bg-blue-100 text-blue-800", hint: "গ্রাহকের সাথে কথা বলে নিশ্চিত" },
  processing: { label: "প্রসেসিং", color: "bg-cyan-100 text-cyan-800", hint: "প্যাকিং চলছে" },
  on_hold: { label: "হোল্ড", color: "bg-orange-100 text-orange-800", hint: "সাময়িক স্থগিত (ফোন ধরছে না, পেমেন্ট বাকি ইত্যাদি)" },
  shipped: { label: "শিপড", color: "bg-violet-100 text-violet-800", hint: "কুরিয়ারে পাঠানো হয়েছে" },
  delivered: { label: "কমপ্লিট", color: "bg-emerald-100 text-emerald-800", hint: "গ্রাহক পণ্য পেয়েছে — অর্ডার সম্পূর্ণ" },
  cancelled: { label: "বাতিল", color: "bg-red-100 text-red-700", hint: "অর্ডার বাতিল — স্টক ফেরত যোগ হবে" },
  returned: { label: "রিটার্ন", color: "bg-gray-200 text-gray-700", hint: "পণ্য ফেরত এসেছে — স্টক ফেরত যোগ হবে" },
};

export const ORDER_STATUSES = Object.keys(ORDER_STATUS) as [string, ...string[]];
/** এই অবস্থাগুলো বিক্রির হিসাবে ধরা হয় না, আর এগুলোতে স্টক ফেরত যায় */
export const VOID_STATUSES = ["cancelled", "returned"];

export const BD_DISTRICTS = [
  "ঢাকা", "গাজীপুর", "নারায়ণগঞ্জ", "নরসিংদী", "মুন্সীগঞ্জ", "মানিকগঞ্জ", "টাঙ্গাইল", "কিশোরগঞ্জ", "ফরিদপুর", "গোপালগঞ্জ", "মাদারীপুর", "রাজবাড়ী", "শরীয়তপুর",
  "চট্টগ্রাম", "কক্সবাজার", "কুমিল্লা", "ফেনী", "নোয়াখালী", "লক্ষ্মীপুর", "চাঁদপুর", "ব্রাহ্মণবাড়িয়া", "রাঙ্গামাটি", "খাগড়াছড়ি", "বান্দরবান",
  "রাজশাহী", "নাটোর", "নওগাঁ", "চাঁপাইনবাবগঞ্জ", "পাবনা", "সিরাজগঞ্জ", "বগুড়া", "জয়পুরহাট",
  "খুলনা", "যশোর", "সাতক্ষীরা", "বাগেরহাট", "নড়াইল", "মাগুরা", "ঝিনাইদহ", "কুষ্টিয়া", "চুয়াডাঙ্গা", "মেহেরপুর",
  "বরিশাল", "ভোলা", "পটুয়াখালী", "পিরোজপুর", "ঝালকাঠি", "বরগুনা",
  "সিলেট", "মৌলভীবাজার", "হবিগঞ্জ", "সুনামগঞ্জ",
  "রংপুর", "দিনাজপুর", "ঠাকুরগাঁও", "পঞ্চগড়", "নীলফামারী", "লালমনিরহাট", "কুড়িগ্রাম", "গাইবান্ধা",
  "ময়মনসিংহ", "জামালপুর", "শেরপুর", "নেত্রকোণা",
];

export const PAYMENT_METHOD: Record<string, string> = {
  cod: "ক্যাশ অন ডেলিভারি",
  bkash: "বিকাশ",
  nagad: "নগদ",
};
