import "server-only";
import { Order } from "@/models/Order";
import { Coupon } from "@/models/Coupon";
import { restoreStock } from "./stock";

/** অর্ডার স্থায়ীভাবে মুছে ফেলা — স্টক ও কুপনের ব্যবহার ফেরত দিয়ে */
export async function deleteOrders(ids: string[]): Promise<number> {
  const orders = await Order.find({ _id: { $in: ids } }).lean();
  for (const o of orders) {
    if (!o.stockRestored) await restoreStock(o.items);
    if (o.couponCode) await Coupon.updateOne({ code: o.couponCode, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } });
  }
  const r = await Order.deleteMany({ _id: { $in: orders.map((o) => o._id) } });
  return r.deletedCount;
}
