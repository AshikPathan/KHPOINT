"use client";
import { useRef } from "react";
import { BadgeCheck, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import type { TestimonialT } from "@/lib/types";
import { img } from "@/lib/format";
import { Stars } from "./Stars";

export function Testimonials({ items, title }: { items: TestimonialT[]; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  if (items.length === 0) return null;
  const avg = items.reduce((s, t) => s + t.rating, 0) / items.length;
  const scroll = (d: 1 | -1) => ref.current?.scrollBy({ left: d * ref.current.clientWidth, behavior: "smooth" });
  return (
    <section className="container-x mt-6">
      <div className="rounded-2xl bg-white p-5 shadow-card md:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-gray-900 md:text-2xl">
            {title} <Heart className="h-5 w-5 fill-sale/70 text-sale/70" />
          </h2>
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <span>{avg.toLocaleString("bn-BD", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}/৫ গড় রেটিং</span>
            <Stars value={avg} className="h-4 w-4" />
          </div>
        </div>
        <div className="relative">
          <div ref={ref} className="no-scrollbar flex snap-x gap-4 overflow-x-auto">
            {items.map((t) => (
              <div key={t._id} className="flex w-full shrink-0 snap-start gap-4 rounded-xl bg-cream p-5 md:w-[calc(33.333%-11px)]">
                <span className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-brand-soft">
                  {t.avatar?.url ? (
                    <img src={img(t.avatar.url, 120)} alt={t.name} className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex h-full items-center justify-center text-lg font-bold text-brand">{t.name.slice(0, 1)}</span>
                  )}
                </span>
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 font-semibold text-gray-900">
                    {t.name} <BadgeCheck className="h-4 w-4 fill-brand text-white" />
                  </p>
                  <Stars value={t.rating} />
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">{t.text}</p>
                </div>
              </div>
            ))}
          </div>
          {items.length > 3 && (
            <>
              <button onClick={() => scroll(-1)} className="absolute -left-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white p-2 shadow md:block" aria-label="আগের">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button onClick={() => scroll(1)} className="absolute -right-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white p-2 shadow md:block" aria-label="পরের">
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
