import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BannerT } from "@/lib/types";
import { img } from "@/lib/format";

export function PromoBanners({ banners }: { banners: BannerT[] }) {
  if (banners.length === 0) return null;
  return (
    <section className="container-x mt-6 grid gap-4 md:grid-cols-3">
      {banners.map((b) => (
        <Link
          key={b._id}
          href={b.link || "/shop"}
          className="group relative flex min-h-[150px] overflow-hidden rounded-xl p-5 md:min-h-[170px] md:p-6"
          style={{ backgroundColor: b.bgColor || "#E4E9D6" }}
        >
          <div className="relative z-10 flex max-w-[58%] flex-col">
            {b.tag && <p className="text-xs font-medium text-gray-600">{b.tag}</p>}
            <h3 className="mt-1.5 font-serif text-xl font-bold leading-snug text-gray-900 md:text-2xl">{b.title}</h3>
            <span className="mt-auto flex items-center gap-1.5 pt-4 text-sm font-semibold text-gray-900">
              {b.buttonText || "এখনই কিনুন"}
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </div>
          {b.image?.url && (
            <>
              <img
                src={img(b.image.url, 600)}
                alt={b.title}
                loading="lazy"
                className="absolute inset-y-0 right-0 h-full w-[52%] object-cover transition duration-500 group-hover:scale-105"
              />
              <div
                className="absolute inset-y-0 right-[34%] w-[24%]"
                style={{ background: `linear-gradient(to right, ${b.bgColor || "#E4E9D6"}, transparent)` }}
              />
            </>
          )}
        </Link>
      ))}
    </section>
  );
}
