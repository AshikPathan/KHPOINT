import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Order } from "@/models/Order";
import { body, fail, handler, ok } from "@/lib/api";

export const POST = handler(async (req: Request) => {
  await dbConnect();
  const d = await body(
    req,
    z.object({
      orderNumber: z.string().trim().toUpperCase().min(3, "অর্ডার নম্বর দিন"),
      phone: z.string().trim().transform((s) => s.replace(/[\s-]/g, "").replace(/^\+?88/, "")),
    })
  );
  const o = await Order.findOne({ orderNumber: d.orderNumber, "customer.phone": d.phone }).lean();
  if (!o) return fail("এই নম্বর ও মোবাইল দিয়ে কোনো অর্ডার পাওয়া যায়নি", 404);
  return ok({
    orderNumber: o.orderNumber,
    status: o.status,
    total: o.total,
    createdAt: o.createdAt,
    items: o.items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price })),
    history: o.statusHistory,
    courier: o.courier?.name ? { name: o.courier.name, trackingId: o.courier.trackingId } : null,
  });
});
