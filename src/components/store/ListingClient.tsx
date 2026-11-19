"use client";
import Link from "next/link";
import { useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import type { CategoryT, ProductT } from "@/lib/types";
import { Icon } from "@/lib/icons";
import { bn, finalPrice } from "@/lib/format";
import { SORTS } from "@/lib/sorts";
import { Pagination, ProductGrid } from "./ProductGrid";
import { SortSelect } from "./SortSelect";

const PAGE_SIZE = 20;

type Props = {
  title: string;
  products: ProductT[];
  categories: CategoryT[];
  activeSlug?: string;
  basePath: string;
};

type Params = { q: string; sort: string; page: number };

// সাজানো, খোঁজা ও পাতা বদলানো ব্রাউজারেই হয় — তাই ক্লিক করার সাথে সাথে ফল দেখায়
function View({ title, products, categories, activeSlug, basePath, params }: Props & { params: Params }) {
  const { q, sort, page } = params;
  const filtered = useMemo(() => {
    let list = products;
    const needle = q.trim().toLowerCase();
    if (needle) list = list.filter((p) => p.name.toLowerCase().includes(needle) || p.slug.includes(needle));
    if (sort === "offer") list = list.filter((p) => p.salePrice && p.salePrice > 0 && p.salePrice < p.price);
    const sorted = [...list];
    if (sort === "popular") sorted.sort((a, b) => (b.soldCount ?? 0) - (a.soldCount ?? 0));
    else if (sort === "price-asc") sorted.sort((a, b) => finalPrice(a) - finalPrice(b));
    else if (sort === "price-desc") sorted.sort((a, b) => finalPrice(b) - finalPrice(a));
    return sorted;
  }, [products, q, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), pages);
  const shown = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const heading = q ? `"${q}" খোঁজার ফলাফল` : sort && sort !== "new" && SORTS[sort] && !activeSlug ? SORTS[sort] : title;
  const href = (n: number) => {
    const u = new URLSearchParams();
    if (q) u.set("q", q);
    if (sort && sort !== "new") u.set("sort", sort);
    if (n > 1) u.set("page", String(n));
    const s = u.toString();
    return `${basePath}${s ? `?${s}` : ""}`;
  };

  return (
    <div className="container-x py-6 md:py-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900 md:text-3xl">{heading}</h1>
          <p className="mt-1 text-sm text-gray-500">{bn(filtered.length)}টি পণ্য</p>
        </div>
        <Suspense>
          <SortSelect sorts={SORTS} />
        </Suspense>
      </div>
      <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
        <aside className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:block lg:space-y-1 lg:self-start lg:rounded-2xl lg:bg-white lg:p-3 lg:shadow-card">
          <Link
            href="/shop"
            className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${!activeSlug ? "bg-brand text-white" : "bg-white hover:bg-brand-soft lg:bg-transparent"}`}
          >
            সব পণ্য
          </Link>
          {categories.map((c) => (
            <Link
              key={c._id}
              href={`/category/${c.slug}`}
              className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${
                activeSlug === c.slug ? "bg-brand text-white" : "bg-white hover:bg-brand-soft lg:bg-transparent"
              }`}
            >
              <Icon name={c.icon} className="h-4 w-4" />
              {c.name}
            </Link>
          ))}
        </aside>
        <div>
          <ProductGrid products={shown} />
          <Pagination page={current} pages={pages} base={href} />
        </div>
      </div>
    </div>
  );
}

function WithParams(props: Props) {
  const sp = useSearchParams();
  const params: Params = { q: (sp.get("q") ?? "").slice(0, 100), sort: sp.get("sort") ?? "new", page: Number(sp.get("page")) || 1 };
  return <View {...props} params={params} />;
}

export function ListingClient(props: Props) {
  return (
    <Suspense fallback={<View {...props} params={{ q: "", sort: "new", page: 1 }} />}>
      <WithParams {...props} />
    </Suspense>
  );
}
