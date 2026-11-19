import { Banner } from "@/models/Banner";
import { bannerSchema } from "@/lib/schemas";
import { itemRoutes, removedImageIds } from "@/lib/crud";
import { deleteImages } from "@/lib/cloudinary";

export const { PATCH, DELETE } = itemRoutes({
  model: Banner,
  permission: "homepage",
  schema: bannerSchema,
  onUpdate: async (before, after) => {
    await deleteImages(removedImageIds([before.image, before.mobileImage], [after.image, after.mobileImage]));
  },
  onDelete: async (doc) => deleteImages([doc.image?.publicId, doc.mobileImage?.publicId]),
});
