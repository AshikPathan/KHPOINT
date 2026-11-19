import { dbConnect } from "@/lib/db";
import { Product } from "@/models/Product";
import { handler, isObjectId, ok } from "@/lib/api";

// উইশলিস্টের পণ্যগুলো আইডি দিয়ে আনা
export const GET = handler(async (req: Request) => {
  const ids = (new URL(req.url).searchParams.get("ids") ?? "").split(",").filter(isObjectId).slice(0, 100);
  if (ids.length === 0) return ok([]);
  await dbConnect();
  return ok(await Product.find({ _id: { $in: ids }, isActive: true }).lean());
});
