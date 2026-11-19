import { dbConnect } from "@/lib/db";
import { Order } from "@/models/Order";
import { fail, handler, isObjectId, ok } from "@/lib/api";
import { requireApiAdmin } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

// Steadfast কুরিয়ারে অর্ডার পাঠানো
export const POST = handler(async (_req: Request, ctx: Ctx) => {
  await requireApiAdmin("orders");
  const key = process.env.STEADFAST_API_KEY;
  const secret = process.env.STEADFAST_SECRET_KEY;
  if (!key || !secret) return fail("Steadfast-এর API Key ও Secret Key সেট করা নেই (STEADFAST_API_KEY, STEADFAST_SECRET_KEY)", 400);
  const { id } = await ctx.params;
  if (!isObjectId(id)) return fail("অর্ডার পাওয়া যায়নি", 404);
  await dbConnect();
  const order = await Order.findById(id);
  if (!order) return fail("অর্ডার পাওয়া যায়নি", 404);
  if (order.courier?.consignmentId) return fail("এই অর্ডার আগেই কুরিয়ারে পাঠানো হয়েছে", 409);

  const c = order.customer ?? { name: "", phone: "", address: "", city: "", note: "" };
  const base = process.env.STEADFAST_BASE_URL || "https://portal.packzy.com/api/v1";
  const res = await fetch(`${base}/create_order`, {
    method: "POST",
    headers: { "Api-Key": key, "Secret-Key": secret, "Content-Type": "application/json" },
    body: JSON.stringify({
      invoice: order.orderNumber,
      recipient_name: c.name,
      recipient_phone: c.phone,
      recipient_address: [c.address, c.city].filter(Boolean).join(", "),
      cod_amount: order.paymentStatus === "paid" ? 0 : order.total,
      note: c.note || "",
    }),
  });
  const json = (await res.json().catch(() => ({}))) as {
    status?: number;
    message?: string;
    consignment?: { consignment_id?: number | string; tracking_code?: string; status?: string };
  };
  if (!res.ok || json.status !== 200 || !json.consignment) return fail(`Steadfast: ${json.message || "অর্ডার পাঠানো যায়নি"}`, 502);

  order.courier = {
    name: "Steadfast",
    consignmentId: String(json.consignment.consignment_id ?? ""),
    trackingId: json.consignment.tracking_code ?? "",
    status: json.consignment.status ?? "",
  };
  if (order.status === "pending" || order.status === "confirmed") {
    order.status = "shipped";
    order.statusHistory.push({ status: "shipped", note: "Steadfast-এ পাঠানো হয়েছে", at: new Date() });
  }
  await order.save();
  return ok(order);
});
