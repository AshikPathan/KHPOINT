import { dbConnect } from "@/lib/db";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { Coupon } from "@/models/Coupon";
import { nextSeq } from "@/models/Counter";
import { body, fail, handler, ok } from "@/lib/api";
import { checkoutSchema } from "@/lib/schemas";
import { getSettings } from "@/lib/settings";
import { couponDiscount, deliveryCharge } from "@/lib/pricing";
import { finalPrice } from "@/lib/format";
import { restoreStock } from "@/lib/stock";
import { refreshStore } from "@/lib/cache";
import { after } from "next/server";
import { sendCapiEvents, userFromRequest } from "@/lib/meta-capi";
import { metaCustomData } from "@/lib/track-shared";

// গ্রাহকের অর্ডার — দাম সবসময় সার্ভারে ডাটাবেস থেকে হিসাব হয়
export const POST = handler(async (req: Request) => {
  await dbConnect();
  const d = await body(req, checkoutSchema);
  const settings = await getSettings();

  if (d.paymentMethod === "cod" && !settings.payment.cod) return fail("ক্যাশ অন ডেলিভারি এখন বন্ধ আছে");
  if (d.paymentMethod !== "cod") {
    if (!settings.payment[d.paymentMethod].enabled) return fail("এই পেমেন্ট মাধ্যম এখন বন্ধ আছে");
    if (!d.transactionId) return fail("ট্রানজেকশন আইডি দিন");
  }

  const ids = [...new Set(d.items.map((i) => i.productId))];
  const products = await Product.find({ _id: { $in: ids }, isActive: true }).lean();
  const map = new Map(products.map((p) => [String(p._id), p]));

  // একই পণ্যের মোট পরিমাণ (ভিন্ন সাইজ/রং হলেও)
  const qtyByProduct = new Map<string, number>();
  for (const i of d.items) qtyByProduct.set(i.productId, (qtyByProduct.get(i.productId) ?? 0) + i.quantity);

  const items = [];
  for (const i of d.items) {
    const p = map.get(i.productId);
    if (!p) return fail("কার্টের একটি পণ্য এখন আর পাওয়া যাচ্ছে না। কার্ট থেকে সরিয়ে আবার চেষ্টা করুন।", 409);
    if (p.stock < (qtyByProduct.get(i.productId) ?? 0)) return fail(`"${p.name}" স্টকে আছে মাত্র ${p.stock}টি`, 409);
    items.push({
      product: p._id,
      name: p.name,
      slug: p.slug,
      image: p.images?.[0]?.url ?? "",
      price: finalPrice(p),
      quantity: i.quantity,
      size: i.size,
      color: i.color,
    });
  }

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  let discount = 0;
  let couponCode = "";
  if (d.couponCode) {
    const c = await Coupon.findOne({ code: d.couponCode.toUpperCase() }).lean();
    if (!c) return fail("কুপন কোড সঠিক নয়");
    const r = couponDiscount(c, subtotal);
    if (r.error) return fail(r.error);
    discount = r.discount;
    couponCode = c.code;
  }
  const charge = deliveryCharge(settings, d.deliveryZone, subtotal);

  // স্টক কমানো — একসাথে অনেক অর্ডার এলেও স্টক মাইনাসে যাবে না
  const taken: { product: unknown; quantity: number }[] = [];
  for (const [pid, qty] of qtyByProduct) {
    const r = await Product.updateOne({ _id: pid, stock: { $gte: qty } }, { $inc: { stock: -qty, soldCount: qty } });
    if (r.modifiedCount !== 1) {
      await restoreStock(taken);
      return fail(`"${map.get(pid)?.name}" এর স্টক শেষ হয়ে গেছে`, 409);
    }
    taken.push({ product: pid, quantity: qty });
  }

  if (couponCode) {
    const c = await Coupon.findOneAndUpdate({ code: couponCode }, { $inc: { usedCount: 1 } });
    if (!c) couponCode = "";
  }

  const order = await Order.create({
    orderNumber: `KH${1000 + (await nextSeq("order"))}`,
    customer: { name: d.name, phone: d.phone, email: d.email || undefined, address: d.address, city: d.city, note: d.note },
    items,
    subtotal,
    deliveryZone: d.deliveryZone,
    deliveryCharge: charge,
    discount,
    couponCode: couponCode || undefined,
    total: Math.max(0, subtotal - discount + charge),
    paymentMethod: d.paymentMethod,
    paymentNumber: d.paymentNumber || undefined,
    transactionId: d.transactionId || undefined,
    statusHistory: [{ status: "pending", note: "অর্ডার করা হয়েছে", at: new Date() }],
  });

  // স্টক বদলেছে, তাই দোকানের পেজ নতুন করা
  refreshStore();

  // Meta Conversions API — সার্ভার থেকে Purchase (ব্রাউজারের Pixel-এর সাথে একই event_id)
  const user = { ...userFromRequest(req), phone: d.phone, name: d.name, city: d.city, externalId: d.phone };
  const customData = metaCustomData({
    value: order.total ?? 0,
    orderId: order.orderNumber,
    items: items.map((i) => ({ id: String(i.product), name: i.name, price: i.price, quantity: i.quantity })),
  });
  after(() =>
    sendCapiEvents([{ eventName: "Purchase", eventId: `purchase_${order.orderNumber}`, eventSourceUrl: req.headers.get("referer") ?? undefined, user, customData }])
  );
  return ok({ orderNumber: order.orderNumber, total: order.total }, 201);
});
