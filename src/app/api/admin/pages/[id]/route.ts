import { Page } from "@/models/Page";
import { pageSchema } from "@/lib/schemas";
import { itemRoutes } from "@/lib/crud";
import { preparePage } from "../prepare";

export const { PATCH, DELETE } = itemRoutes({ model: Page, permission: "pages", schema: pageSchema, prepare: preparePage });
