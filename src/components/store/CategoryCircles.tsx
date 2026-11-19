import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import type { CategoryT } from "@/lib/types";
import { Icon } from "@/lib/icons";
import { img } from "@/lib/format";

export function CategoryCircles({ categories }: { categories: CategoryT[] }) {
  const list = categories.filter((c) => c.showOnHome).slice(0, 11);
  if (list.length === 0) return null;
  return (
    <section className="container-x mt-8">
      <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:justify-between md:px-0">
        {list.map((c) => (
          <Link key={c._id} href={`/category/${c.slug}`} className="group flex w-[84px] shrink-0 flex-col items-center gap-2.5 md:w-[96px]">
            <span
              className="flex h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-full border-4 border-white shadow-card transition group-hover:-translate-y-0.5 md:h-[84px] md:w-[84px]"
              style={{ backgroundColor: c.bgColor || "#E6EFE8" }}
            >
              {c.image?.url ? (
                <img src={img(c.image.url, 200)} alt={c.name} className="h-full w-full object-cover" />
              ) : (
                <Icon name={c.icon} className="h-8 w-8 text-gray-800" />
              )}
            </span>
            <span className="text-center text-[13px] font-medium leading-tight text-gray-800">{c.name}</span>
          </Link>
        ))}
        <Link href="/categories" className="group flex w-[84px] shrink-0 flex-col items-center gap-2.5 md:w-[96px]">
          <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full border-4 border-white bg-white shadow-card transition group-hover:-translate-y-0.5 md:h-[84px] md:w-[84px]">
            <LayoutGrid className="h-7 w-7 text-gray-800" strokeWidth={1.6} />
          </span>
          <span className="text-center text-[13px] font-medium text-gray-800">সব দেখুন</span>
        </Link>
      </div>
    </section>
  );
}
