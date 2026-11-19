import { Page } from "@/models/Page";
import { pageSchema } from "@/lib/schemas";
import { collectionRoutes } from "@/lib/crud";
import { preparePage } from "./prepare";

export const { POST } = collectionRoutes({ model: Page, permission: "pages", schema: pageSchema, prepare: preparePage });
