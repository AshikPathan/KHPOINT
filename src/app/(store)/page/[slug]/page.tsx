import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { dbConnect } from "@/lib/db";
import { Page } from "@/models/Page";

type P = Promise<{ slug: string }>;

const getPage = cache(async (slug: string) => {
  await dbConnect();
  return Page.findOne({ slug: decodeURIComponent(slug), isActive: true }).lean();
});

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const p = await getPage((await params).slug);
  if (!p) return {};
  return { title: p.seo?.title || p.title, description: p.seo?.description || p.content.slice(0, 160), alternates: { canonical: `/page/${p.slug}` } };
}

export default async function StaticPage({ params }: { params: P }) {
  const p = await getPage((await params).slug);
  if (!p) notFound();
  return (
    <div className="container-x py-8">
      <article className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-card md:p-10">
        <h1 className="mb-5 font-serif text-2xl font-bold md:text-3xl">{p.title}</h1>
        <div className="whitespace-pre-line leading-relaxed text-gray-700">{p.content}</div>
      </article>
    </div>
  );
}
