"use client";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductT } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export function ProductCarousel({ products }: { products: ProductT[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div className="relative">
      <div ref={ref} className="no-scrollbar -mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1 md:gap-4">
        {products.map((p) => (
          <div key={p._id} className="w-[46%] shrink-0 snap-start sm:w-[31%] md:w-[calc(20%-13px)]">
            <ProductCard p={p} />
          </div>
        ))}
      </div>
      {products.length > 5 && (
        <>
          <button onClick={() => scroll(-1)} className="absolute -left-4 top-1/3 hidden h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg md:flex" aria-label="আগের">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button onClick={() => scroll(1)} className="absolute -right-4 top-1/3 hidden h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg md:flex" aria-label="পরের">
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
    </div>
  );
}
