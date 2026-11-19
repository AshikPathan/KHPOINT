import { z } from "zod";
import { body, handler, ok } from "@/lib/api";
import { requireApiAdmin } from "@/lib/auth";
import { setCapiToken } from "@/lib/tracking-config";

// Conversions API টোকেন সেভ বা মুছে ফেলা (টোকেন কখনো ফেরত পাঠানো হয় না)
export const PATCH = handler(async (req: Request) => {
  await requireApiAdmin("seo");
  const { token } = await body(req, z.object({ token: z.string().trim().max(1000).nullable() }));
  await setCapiToken(token || null);
  return ok({ hasToken: Boolean(token) });
});
