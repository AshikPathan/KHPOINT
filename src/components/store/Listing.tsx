import Link from "next/link";
import { Suspense } from "react";
import type { CategoryT, ProductT } from "@/lib/types";
import { Icon } from "@/lib/icons";
import { bn } from "@/lib/format";
import { SORTS } from "@/lib/sorts";
import { Pagination, ProductGrid } from "./ProductGrid";
import { SortSelect } from "./SortSelect";

export function Listing(props: {
  title: string;
  subtitle?: string;
  products: ProductT[];
  total: number;
  page: number;
  pages: number;
  categories: CategoryT[];
  activeSlug?: string;
  pageHref: (p: number) => string;
}) {
  return (
    <div className="container-x py-6 md:py-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900 md:text-3xl">{props.title}</h1>
          <p className="mt-1 text-sm text-gray-500">{props.subtitle ?? `${bn(props.total)}টি পণ্য`}</p>
        </div>
        <Suspense>
          <SortSelect sorts={SORTS} />
        </Suspense>
      </div>
      <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
        <aside className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:block lg:space-y-1 lg:self-start lg:rounded-2xl lg:bg-white lg:p-3 lg:shadow-card">
          <Link
            href="/shop"
            className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${!props.activeSlug ? "bg-brand text-white" : "bg-white hover:bg-brand-soft lg:bg-transparent"}`}
          >
            সব পণ্য
          </Link>
          {props.categories.map((c) => (
            <Link
              key={c._id}
              href={`/category/${c.slug}`}
              className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${
                props.activeSlug === c.slug ? "bg-brand text-white" : "bg-white hover:bg-brand-soft lg:bg-transparent"
              }`}
            >
              <Icon name={c.icon} className="h-4 w-4" />
              {c.name}
            </Link>
          ))}
        </aside>
        <div>
          <ProductGrid products={props.products} />
          <Pagination page={props.page} pages={props.pages} base={props.pageHref} />
        </div>
      </div>
    </div>
  );
}
