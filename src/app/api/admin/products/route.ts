import { Product } from "@/models/Product";
import { productSchema } from "@/lib/schemas";
import { collectionRoutes } from "@/lib/crud";
import { prepareProduct } from "./prepare";

export const { POST } = collectionRoutes({ model: Product, permission: "products", schema: productSchema, prepare: prepareProduct });
