import type { z } from "zod";
import { slugify } from "@/lib/format";
import type { categorySchema } from "@/lib/schemas";

export function prepareCategory(d: z.infer<typeof categorySchema>) {
  return { ...d, slug: slugify(d.slug || d.name) };
}
