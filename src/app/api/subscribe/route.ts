import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Subscriber } from "@/models/Subscriber";
import { body, handler, ok } from "@/lib/api";

export const POST = handler(async (req: Request) => {
  await dbConnect();
  const { email } = await body(req, z.object({ email: z.string().trim().toLowerCase().email("সঠিক ইমেইল দিন") }));
  await Subscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
  return ok({ ok: true });
});
