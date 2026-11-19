import { z } from "zod";
import { revalidatePath } from "next/cache";
import { refreshStoreData } from "@/lib/cache";
import { dbConnect } from "@/lib/db";
import { body, fail, handler, ok } from "@/lib/api";
import { requireApiAdmin } from "@/lib/auth";
import { deleteOrders } from "@/lib/order-delete";

// একসাথে অনেকগুলো অর্ডার ডিলিট
export const POST = handler(async (req: Request) => {
  await requireApiAdmin("orders");
  await dbConnect();
  const { ids } = await body(req, z.object({ ids: z.array(z.string().regex(/^[a-f\d]{24}$/i)).min(1, "কোনো অর্ডার বাছাই করা হয়নি").max(500) }));
  const deleted = await deleteOrders(ids);
  if (deleted === 0) return fail("অর্ডার পাওয়া যায়নি", 404);
  revalidatePath("/admin", "layout");
  refreshStoreData();
  return ok({ deleted });
});
