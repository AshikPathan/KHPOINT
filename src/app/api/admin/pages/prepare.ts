import { slugify } from "@/lib/format";

export const preparePage = (d: { title: string; slug: string }) => ({ ...d, slug: slugify(d.slug || d.title) });
