import { Banner } from "@/models/Banner";
import { bannerSchema } from "@/lib/schemas";
import { collectionRoutes } from "@/lib/crud";

export const { POST } = collectionRoutes({ model: Banner, permission: "homepage", schema: bannerSchema });
