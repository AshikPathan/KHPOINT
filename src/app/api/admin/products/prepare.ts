import type { z } from "zod";
import { slugify } from "@/lib/format";
import type { productSchema } from "@/lib/schemas";
import { isObjectId } from "@/lib/api";

export function prepareProduct(d: z.infer<typeof productSchema>) {
  const salePrice = d.salePrice && d.salePrice > 0 && d.salePrice < d.price ? d.salePrice : null;
  return {
    ...d,
    salePrice,
    slug: slugify(d.slug || d.name),
    category: d.category && isObjectId(d.category) ? d.category : null,
    sizes: d.sizes.filter(Boolean),
    colors: d.colors.filter(Boolean),
    benefits: d.benefits.filter(Boolean),
    specs: d.specs.filter((s) => s.label && s.value),
  };
}
