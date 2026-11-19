import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { categorySchema } from "@/lib/schemas";
import { itemRoutes } from "@/lib/crud";
import { deleteImage } from "@/lib/cloudinary";
import { prepareCategory } from "../prepare";

export const { PATCH, DELETE } = itemRoutes({
  model: Category,
  permission: "categories",
  schema: categorySchema,
  prepare: prepareCategory,
  onUpdate: async (before, after) => {
    const img = after.image as { publicId?: string } | null | undefined;
    if (before.image?.publicId && before.image.publicId !== img?.publicId) await deleteImage(before.image.publicId);
  },
  onDelete: async (doc) => {
    await deleteImage(doc.image?.publicId);
    await Product.updateMany({ category: doc._id }, { $unset: { category: 1 } });
  },
});
