"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useCart } from "@/lib/cart";
import type { ProductT } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export function WishlistView() {
  const wishlist = useCart((s) => s.wishlist);
  const [products, setProducts] = useState<ProductT[] | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => setHydrated(true), []);
  useEffect(() => {
    if (!hydrated) return;
    if (wishlist.length === 0) return setProducts([]);
    fetch(`/api/products?ids=${wishlist.join(",")}`)
      .then((r) => (r.ok ? r.json() : []))
      .then(setProducts)
      .catch(() => setProducts([]));
  }, [wishlist, hydrated]);

  return (
    <div className="container-x py-8">
      <h1 className="mb-6 font-serif text-2xl font-bold md:text-3xl">আমার উইশলিস্ট</h1>
      {products === null ? (
        <div className="h-40" />
      ) : products.length === 0 ? (
        <div className="rounded-2xl bg-white py-16 text-center shadow-card">
          <Heart className="mx-auto h-12 w-12 text-gray-300" />
          <p className="mt-3 text-gray-600">উইশলিস্টে কোনো পণ্য নেই</p>
          <Link href="/shop" className="btn-primary mt-5">পণ্য দেখুন</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-5">
          {products.map((p) => <ProductCard key={p._id} p={p} />)}
        </div>
      )}
    </div>
  );
}
