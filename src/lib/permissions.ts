export const PERMISSIONS = {
  dashboard: "ড্যাশবোর্ড",
  products: "পণ্য",
  categories: "ক্যাটাগরি",
  orders: "অর্ডার",
  customers: "গ্রাহক",
  coupons: "কুপন",
  homepage: "হোমপেজ",
  pages: "পেজ",
  reports: "রিপোর্ট",
  seo: "SEO",
  settings: "সাইট সেটিং",
  staff: "স্টাফ",
} as const;

export type Permission = keyof typeof PERMISSIONS;

export function can(user: { role: string; permissions?: string[] } | null | undefined, p: Permission): boolean {
  if (!user) return false;
  if (user.role === "admin") return true;
  return (user.permissions ?? []).includes(p);
}
