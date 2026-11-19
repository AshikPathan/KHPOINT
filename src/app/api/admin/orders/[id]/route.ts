import { z } from "zod";
import { revalidatePath } from "next/cache";
import { refreshStoreData } from "@/lib/cache";
import { dbConnect } from "@/lib/db";
import { Order } from "@/models/Order";
import { body, fail, handler, isObjectId, ok } from "@/lib/api";
import { requireApiAdmin } from "@/lib/auth";
import { restoreStock, takeStock } from "@/lib/stock";
import { ORDER_STATUSES, VOID_STATUSES } from "@/lib/format";
import { deleteOrders } from "@/lib/order-delete";

const money = z.coerce.number().min(0).max(10_000_000);

const schema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  statusNote: z.string().max(300).optional(),
  paymentStatus: z.enum(["unpaid", "paid"]).optional(),
  courier: z.object({ name: z.string().max(60), trackingId: z.string().max(100) }).partial().optional(),
  adminNote: z.string().max(2000).optional(),
  // অর্ডারের তথ্য এডিট
  customer: z
    .object({
      name: z.string().trim().min(1, "গ্রাহকের নাম দিন").max(100),
      phone: z.string().trim().min(6, "মোবাইল নম্বর দিন").max(20),
      email: z.string().trim().max(120).optional().default(""),
      address: z.string().trim().min(2, "বিভাগ/জেলা দিন").max(500),
      city: z.string().trim().max(100).optional().default(""),
      note: z.string().trim().max(500).optional().default(""),
    })
    .optional(),
  deliveryZone: z.enum(["inside", "outside"]).optional(),
  deliveryCharge: money.optional(),
  discount: money.optional(),
});

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handler(async (req: Request, ctx: Ctx) => {
  const admin = await requireApiAdmin("orders");
  const { id } = await ctx.params;
  if (!isObjectId(id)) return fail("অর্ডার পাওয়া যায়নি", 404);
  await dbConnect();
  const data = await body(req, schema);
  const order = await Order.findById(id);
  if (!order) return fail("অর্ডার পাওয়া যায়নি", 404);

  if (data.status && data.status !== order.status) {
    const toVoid = VOID_STATUSES.includes(data.status);
    if (toVoid && !order.stockRestored) {
      await restoreStock(order.items);
      order.stockRestored = true;
    } else if (!toVoid && order.stockRestored) {
      await takeStock(order.items);
      order.stockRestored = false;
    }
    order.status = data.status as typeof order.status;
    order.statusHistory.push({ status: data.status, note: data.statusNote || `${admin.name} বদলেছেন`, at: new Date() });
    if (data.status === "delivered" && order.paymentMethod === "cod") order.paymentStatus = "paid";
  } else if (data.statusNote) {
    order.statusHistory.push({ status: order.status, note: data.statusNote, at: new Date() });
  }

  if (data.paymentStatus) order.paymentStatus = data.paymentStatus;
  if (data.courier) order.courier = { ...(order.courier ?? {}), ...data.courier };
  if (data.adminNote !== undefined) order.adminNote = data.adminNote;

  if (data.customer) order.customer = { ...data.customer, email: data.customer.email || undefined };
  if (data.deliveryZone) order.deliveryZone = data.deliveryZone;
  if (data.deliveryCharge !== undefined) order.deliveryCharge = data.deliveryCharge;
  if (data.discount !== undefined) order.discount = Math.min(data.discount, order.subtotal ?? 0);
  if (data.deliveryCharge !== undefined || data.discount !== undefined) {
    order.total = Math.max(0, (order.subtotal ?? 0) - (order.discount ?? 0) + (order.deliveryCharge ?? 0));
  }
  if (data.customer || data.deliveryCharge !== undefined || data.discount !== undefined) {
    order.statusHistory.push({ status: order.status, note: `অর্ডারের তথ্য এডিট করেছেন ${admin.name}`, at: new Date() });
  }

  await order.save();
  revalidatePath("/admin", "layout");
  refreshStoreData();
  return ok(order);
});


export const DELETE = handler(async (_req: Request, ctx: Ctx) => {
  await requireApiAdmin("orders");
  const { id } = await ctx.params;
  if (!isObjectId(id)) return fail("অর্ডার পাওয়া যায়নি", 404);
  await dbConnect();
  if ((await deleteOrders([id])) === 0) return fail("অর্ডার পাওয়া যায়নি", 404);
  revalidatePath("/admin", "layout");
  refreshStoreData();
  return ok({ ok: true });
});
