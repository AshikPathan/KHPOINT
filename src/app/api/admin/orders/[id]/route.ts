import { z } from "zod";
import { revalidatePath } from "next/cache";
import { dbConnect } from "@/lib/db";
import { Order } from "@/models/Order";
import { body, fail, handler, isObjectId, ok } from "@/lib/api";
import { requireApiAdmin } from "@/lib/auth";
import { restoreStock, takeStock } from "@/lib/stock";

const schema = z.object({
  status: z.enum(["pending", "confirmed", "shipped", "delivered", "cancelled"]).optional(),
  statusNote: z.string().max(300).optional(),
  paymentStatus: z.enum(["unpaid", "paid"]).optional(),
  courier: z.object({ name: z.string().max(60), trackingId: z.string().max(100) }).partial().optional(),
  adminNote: z.string().max(2000).optional(),
});

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handler(async (req: Request, ctx: Ctx) => {
  await requireApiAdmin("orders");
  const { id } = await ctx.params;
  if (!isObjectId(id)) return fail("অর্ডার পাওয়া যায়নি", 404);
  await dbConnect();
  const data = await body(req, schema);
  const order = await Order.findById(id);
  if (!order) return fail("অর্ডার পাওয়া যায়নি", 404);

  if (data.status && data.status !== order.status) {
    if (data.status === "cancelled" && !order.stockRestored) {
      await restoreStock(order.items);
      order.stockRestored = true;
    } else if (order.status === "cancelled" && order.stockRestored) {
      await takeStock(order.items);
      order.stockRestored = false;
    }
    order.status = data.status;
    order.statusHistory.push({ status: data.status, note: data.statusNote ?? "", at: new Date() });
    if (data.status === "delivered" && order.paymentMethod === "cod") order.paymentStatus = "paid";
  }
  if (data.paymentStatus) order.paymentStatus = data.paymentStatus;
  if (data.courier) order.courier = { ...(order.courier ?? {}), ...data.courier };
  if (data.adminNote !== undefined) order.adminNote = data.adminNote;
  await order.save();
  revalidatePath("/admin", "layout");
  return ok(order);
});
