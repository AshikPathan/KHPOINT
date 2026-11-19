import { Testimonial } from "@/models/Testimonial";
import { testimonialSchema } from "@/lib/schemas";
import { collectionRoutes } from "@/lib/crud";

export const { POST } = collectionRoutes({ model: Testimonial, permission: "homepage", schema: testimonialSchema });
