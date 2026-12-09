import { after } from "next/server";
import { z } from "zod";
import { sendCapiEvents, userFromRequest } from "@/lib/meta-capi";
import { metaCustomData } from "@/lib/track-shared";

const schema = z.object({
  name: z.enum(["PageView", "ViewContent", "AddToCart", "InitiateCheckout", "Contact"]),
  eventId: z.string().min(6).max(80),
  url: z.string().max(1000).optional(),
  payload: z
    .object({
      value: z.number().min(0).max(10_000_000).optional(),
      items: z
        .array(z.object({ id: z.string().max(60), name: z.string().max(200), price: z.number().min(0), quantity: z.number().int().min(1).max(1000) }))
        .max(100)
        .optional(),
    })
    .optional(),
});

// ব্রাউজারের ইভেন্ট সার্ভার থেকে Meta Conversions API-তে পাঠানো (উত্তর সাথে সাথে ফেরত দেয়, পাঠানো হয় পরে)
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 204 });
  const d = parsed.data;
  const user = userFromRequest(req);
  after(() =>
    sendCapiEvents([{ eventName: d.name, eventId: d.eventId, eventSourceUrl: d.url, user, customData: metaCustomData(d.payload ?? {}) }])
  );
  return new Response(null, { status: 204 });
}
