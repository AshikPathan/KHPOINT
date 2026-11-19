import { z } from "zod";
import { body, fail, handler, ok } from "@/lib/api";
import { requireApiAdmin } from "@/lib/auth";
import { sendCapiEvents, userFromRequest } from "@/lib/meta-capi";
import { siteUrl } from "@/lib/site";

// Meta-তে একটা পরীক্ষামূলক ইভেন্ট পাঠিয়ে উত্তর দেখানো
export const POST = handler(async (req: Request) => {
  await requireApiAdmin("seo");
  const { testEventCode } = await body(req, z.object({ testEventCode: z.string().trim().max(50).optional() }));
  const r = await sendCapiEvents(
    [{ eventName: "PageView", eventId: `test_${Date.now()}`, eventSourceUrl: siteUrl(req), user: userFromRequest(req) }],
    { testEventCode }
  );
  if (r.skipped) return fail(r.skipped, 400);
  const res = r.response as { events_received?: number; error?: { message?: string; error_user_msg?: string } };
  if (!r.ok) return fail(`Meta বলছে: ${res?.error?.error_user_msg || res?.error?.message || "পাঠানো যায়নি"}`, 502);
  return ok({ eventsReceived: res.events_received ?? 0 });
});
