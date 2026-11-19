import { Category } from "@/models/Category";
import { categorySchema } from "@/lib/schemas";
import { collectionRoutes } from "@/lib/crud";
import { prepareCategory } from "./prepare";

export const { POST } = collectionRoutes({ model: Category, permission: "categories", schema: categorySchema, prepare: prepareCategory });
