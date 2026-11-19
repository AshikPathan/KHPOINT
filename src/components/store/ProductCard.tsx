"use client";
import Link from "next/link";
import { Heart, ImageOff, ShoppingCart } from "lucide-react";
import type { ProductT } from "@/lib/types";
import { bn, discountPercent, finalPrice, img, taka } from "@/lib/format";
import { useCart } from "@/lib/cart";
import { useToast } from "@/components/Toast";
import { track } from "@/lib/track";

export function ProductCard({ p }: { p: ProductT }) {
  const add = useCart((s) => s.add);
  const toggleWish = useCart((s) => s.toggleWish);
  const wished = useCart((s) => s.wishlist.includes(p._id));
  const toast = useToast();
  const off = discountPercent(p.price, p.salePrice);
  const price = finalPrice(p);
  const needsChoice = p.sizes.length > 0 || p.colors.length > 0;
  const out = p.stock <= 0;

  return (
    <div className="group relative flex h-full flex-col rounded-xl bg-white p-2.5 shadow-card ring-1 ring-gray-100">
      <Link href={`/product/${p.slug}`} className="relative block aspect-square overflow-hidden rounded-lg bg-[#F1F0EC]">
        {p.images[0]?.url ? (
          <img
            src={img(p.images[0].url, 400)}
            alt={p.images[0].alt || p.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-gray-300">
            <ImageOff className="h-10 w-10" />
          </span>
        )}
        {off > 0 && (
          <span className="absolute left-2 top-2 rounded-md bg-sale-soft px-2 py-0.5 text-xs font-bold text-sale">-{bn(off)}%</span>
        )}
        {out && <span className="absolute bottom-2 left-2 rounded-md bg-gray-900/80 px-2 py-0.5 text-xs text-white">স্টক শেষ</span>}
      </Link>
      <button
        onClick={() => toggleWish(p._id)}
        className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 opacity-100 shadow transition md:opacity-0 md:group-hover:opacity-100"
        aria-label="উইশলিস্টে যোগ করুন"
      >
        <Heart className={`h-4 w-4 ${wished ? "fill-sale text-sale" : "text-gray-600"}`} />
      </button>
      <div className="flex flex-1 flex-col px-1 pt-3">
        <Link href={`/product/${p.slug}`} className="line-clamp-2 min-h-[40px] text-sm font-medium leading-snug text-gray-900 hover:text-brand">
          {p.name}
        </Link>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="leading-tight">
            <p className="text-base font-bold text-sale">{taka(price)}</p>
            {off > 0 && <p className="text-xs text-gray-400 line-through">{taka(p.price)}</p>}
          </div>
          {needsChoice ? (
            <Link
              href={`/product/${p.slug}`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand text-white hover:bg-brand-light"
              aria-label="অপশন বেছে নিন"
            >
              <ShoppingCart className="h-4 w-4" />
            </Link>
          ) : (
            <button
              disabled={out}
              onClick={() => {
                add({ productId: p._id, slug: p.slug, name: p.name, image: p.images[0]?.url ?? "", price, stock: p.stock });
                track("AddToCart", { value: price, items: [{ id: p._id, name: p.name, price, quantity: 1 }] });
                toast("কার্টে যোগ হয়েছে");
              }}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand text-white hover:bg-brand-light disabled:bg-gray-300"
              aria-label="কার্টে যোগ করুন"
            >
              <ShoppingCart className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
