import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Coupon } from "@/models/Coupon";
import { body, fail, handler, ok } from "@/lib/api";
import { couponDiscount } from "@/lib/pricing";

export const POST = handler(async (req: Request) => {
  await dbConnect();
  const { code, subtotal } = await body(req, z.object({ code: z.string().trim().min(1), subtotal: z.coerce.number().min(0) }));
  const c = await Coupon.findOne({ code: code.toUpperCase() }).lean();
  if (!c) return fail("কুপন কোড সঠিক নয়");
  const r = couponDiscount(c, subtotal);
  if (r.error) return fail(r.error);
  return ok({ code: c.code, discount: r.discount });
});
