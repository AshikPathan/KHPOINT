import { Product } from "@/models/Product";
import { productSchema } from "@/lib/schemas";
import { itemRoutes, removedImageIds } from "@/lib/crud";
import { deleteImages } from "@/lib/cloudinary";
import { prepareProduct } from "../prepare";

export const { PATCH, DELETE } = itemRoutes({
  model: Product,
  permission: "products",
  schema: productSchema,
  prepare: prepareProduct,
  onUpdate: async (before, after) => {
    await deleteImages(removedImageIds(before.images ?? [], (after.images as unknown[]) ?? []));
  },
  onDelete: async (doc) => {
    await deleteImages((doc.images ?? []).map((i: { publicId?: string }) => i.publicId));
  },
});
