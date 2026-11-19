import {
  Apple, Baby, BookOpen, Car, Dumbbell, Footprints, Gem as Jewelry, Gift, Headphones, Headset, House, LayoutGrid, Laptop, Leaf,
  Lock, Monitor, Package, PawPrint, RotateCcw, Shirt, ShieldCheck, ShoppingBag, Smartphone, Sofa, Sparkles, Tag,
  ToyBrick, Trophy, Truck, Users, Utensils, Watch, BadgeCheck, Wallet, Clock, Phone,
  type LucideIcon,
} from "lucide-react";

export const ICONS: Record<string, { icon: LucideIcon; label: string }> = {
  ShoppingBag: { icon: ShoppingBag, label: "শপিং ব্যাগ" },
  Monitor: { icon: Monitor, label: "ইলেকট্রনিক্স" },
  Smartphone: { icon: Smartphone, label: "মোবাইল" },
  Laptop: { icon: Laptop, label: "ল্যাপটপ" },
  Headphones: { icon: Headphones, label: "হেডফোন" },
  Watch: { icon: Watch, label: "ঘড়ি" },
  Shirt: { icon: Shirt, label: "পোশাক" },
  Footprints: { icon: Footprints, label: "জুতা" },
  Gem: { icon: Jewelry, label: "গহনা" },
  House: { icon: House, label: "ঘর" },
  Sofa: { icon: Sofa, label: "ফার্নিচার" },
  Utensils: { icon: Utensils, label: "রান্নাঘর" },
  Sparkles: { icon: Sparkles, label: "বিউটি" },
  Trophy: { icon: Trophy, label: "খেলাধুলা" },
  Dumbbell: { icon: Dumbbell, label: "ফিটনেস" },
  ToyBrick: { icon: ToyBrick, label: "খেলনা" },
  Baby: { icon: Baby, label: "শিশু" },
  BookOpen: { icon: BookOpen, label: "বই" },
  PawPrint: { icon: PawPrint, label: "পোষা প্রাণী" },
  Apple: { icon: Apple, label: "খাবার" },
  Leaf: { icon: Leaf, label: "প্রাকৃতিক" },
  Car: { icon: Car, label: "গাড়ি" },
  Gift: { icon: Gift, label: "উপহার" },
  Package: { icon: Package, label: "প্যাকেজ" },
  Tag: { icon: Tag, label: "ট্যাগ" },
  Truck: { icon: Truck, label: "ডেলিভারি" },
  RotateCcw: { icon: RotateCcw, label: "রিটার্ন" },
  Lock: { icon: Lock, label: "তালা" },
  ShieldCheck: { icon: ShieldCheck, label: "নিরাপত্তা" },
  Headset: { icon: Headset, label: "সাপোর্ট" },
  BadgeCheck: { icon: BadgeCheck, label: "যাচাইকৃত" },
  Users: { icon: Users, label: "গ্রাহক" },
  Wallet: { icon: Wallet, label: "ওয়ালেট" },
  Clock: { icon: Clock, label: "সময়" },
  Phone: { icon: Phone, label: "ফোন" },
  LayoutGrid: { icon: LayoutGrid, label: "সব" },
};

export function Icon({ name, className }: { name?: string | null; className?: string }) {
  const I = (name && ICONS[name]?.icon) || ShoppingBag;
  return <I className={className} strokeWidth={1.6} />;
}
