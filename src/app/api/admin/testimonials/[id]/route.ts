import { Testimonial } from "@/models/Testimonial";
import { testimonialSchema } from "@/lib/schemas";
import { itemRoutes, removedImageIds } from "@/lib/crud";
import { deleteImages } from "@/lib/cloudinary";

export const { PATCH, DELETE } = itemRoutes({
  model: Testimonial,
  permission: "homepage",
  schema: testimonialSchema,
  onUpdate: async (before, after) => deleteImages(removedImageIds([before.avatar], [after.avatar])),
  onDelete: async (doc) => deleteImages([doc.avatar?.publicId]),
});
