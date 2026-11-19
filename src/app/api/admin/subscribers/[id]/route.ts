import { Subscriber } from "@/models/Subscriber";
import { itemRoutes } from "@/lib/crud";
import { z } from "zod";

export const { DELETE } = itemRoutes({ model: Subscriber, permission: "homepage", schema: z.object({}) });
