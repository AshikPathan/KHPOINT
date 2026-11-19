import Link from "next/link";
import { getCategories } from "@/lib/queries";
import { Icon } from "@/lib/icons";
import { img } from "@/lib/format";

export const metadata = { title: "সব ক্যাটাগরি" };

export default async function CategoriesPage() {
  const cats = await getCategories();
  return (
    <div className="container-x py-8">
      <h1 className="mb-6 font-serif text-2xl font-bold md:text-3xl">সব ক্যাটাগরি</h1>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {cats.map((c) => (
          <Link key={c._id} href={`/category/${c.slug}`} className="flex flex-col items-center gap-3 rounded-2xl bg-white p-5 text-center shadow-card hover:ring-2 hover:ring-brand/20">
            <span className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full" style={{ backgroundColor: c.bgColor || "#E6EFE8" }}>
              {c.image?.url ? <img src={img(c.image.url, 200)} alt={c.name} className="h-full w-full object-cover" /> : <Icon name={c.icon} className="h-9 w-9 text-gray-800" />}
            </span>
            <span className="text-sm font-medium">{c.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
