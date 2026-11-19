import Link from "next/link";
import { PackageSearch } from "lucide-react";
import type { ProductT } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { bn } from "@/lib/format";

export function ProductGrid({ products }: { products: ProductT[] }) {
  if (products.length === 0)
    return (
      <div className="flex flex-col items-center rounded-2xl bg-white py-16 text-center shadow-card">
        <PackageSearch className="h-12 w-12 text-gray-300" />
        <p className="mt-3 font-medium text-gray-700">কোনো পণ্য পাওয়া যায়নি</p>
        <Link href="/shop" className="btn-primary mt-5">সব পণ্য দেখুন</Link>
      </div>
    );
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p._id} p={p} />
      ))}
    </div>
  );
}

export function Pagination({ page, pages, base }: { page: number; pages: number; base: (p: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav className="mt-8 flex flex-wrap justify-center gap-2">
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <Link
          key={p}
          href={base(p)}
          className={`flex h-10 min-w-10 items-center justify-center rounded-lg px-3 text-sm font-semibold ${
            p === page ? "bg-brand text-white" : "bg-white text-gray-700 shadow-card hover:bg-brand-soft"
          }`}
        >
          {bn(p)}
        </Link>
      ))}
    </nav>
  );
}
