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
import { refreshStoreData } from "@/lib/cache";
import { after } from "next/server";
import { sendCapiEvents, userFromRequest } from "@/lib/meta-capi";
import { metaCustomData } from "@/lib/track-shared";

// চেকআউট পেজ খোলার সময় ডাকা হয় — সার্ভার ও ডাটাবেস সংযোগ আগেই চালু রাখতে (অর্ডার বাটনে চাপলে দ্রুত হয়)
export async function GET() {
  try {
    await dbConnect();
  } catch {}
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}

// গ্রাহকের অর্ডার — দাম সবসময় সার্ভারে ডাটাবেস থেকে হিসাব হয়।
// গতি: যেসব কাজ একটার ওপর আরেকটা নির্ভর করে না, সেগুলো একসাথে চলে।
export const POST = handler(async (req: Request) => {
  const [, d, settings] = await Promise.all([dbConnect(), body(req, checkoutSchema), getSettings()]);

  if (d.paymentMethod === "cod" && !settings.payment.cod) return fail("ক্যাশ অন ডেলিভারি এখন বন্ধ আছে");
  if (d.paymentMethod !== "cod") {
    if (!settings.payment[d.paymentMethod].enabled) return fail("এই পেমেন্ট মাধ্যম এখন বন্ধ আছে");
    if (!d.transactionId) return fail("ট্রানজেকশন আইডি দিন");
  }

  const ids = [...new Set(d.items.map((i) => i.productId))];
  const [products, coupon] = await Promise.all([
    Product.find({ _id: { $in: ids }, isActive: true }).select({ name: 1, slug: 1, price: 1, salePrice: 1, stock: 1, images: { $slice: 1 } }).lean(),
    d.couponCode ? Coupon.findOne({ code: d.couponCode.toUpperCase() }).lean() : Promise.resolve(null),
  ]);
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
  if (d.couponCode) {
    if (!coupon) return fail("কুপন কোড সঠিক নয়");
    const r = couponDiscount(coupon, subtotal);
    if (r.error) return fail(r.error);
    discount = r.discount;
  }
  const couponCode = coupon?.code ?? "";
  const charge = deliveryCharge(settings, d.deliveryZone, subtotal);

  // স্টক কমানো (সব পণ্যের একসাথে), অর্ডার নম্বর ও কুপনের ব্যবহার — সব একসাথে।
  // একসাথে অনেক অর্ডার এলেও স্টক মাইনাসে যাবে না (শর্তসহ আপডেট)।
  const entries = [...qtyByProduct.entries()];
  const [stockResults, seq] = await Promise.all([
    Promise.all(entries.map(([pid, qty]) => Product.updateOne({ _id: pid, stock: { $gte: qty } }, { $inc: { stock: -qty, soldCount: qty } }))),
    nextSeq("order"),
    couponCode ? Coupon.updateOne({ code: couponCode }, { $inc: { usedCount: 1 } }) : Promise.resolve(null),
  ]);
  const failedIdx = stockResults.findIndex((r) => r.modifiedCount !== 1);
  if (failedIdx !== -1) {
    const taken = entries.filter((_, k) => stockResults[k].modifiedCount === 1).map(([pid, qty]) => ({ product: pid, quantity: qty }));
    await Promise.all([
      restoreStock(taken),
      couponCode ? Coupon.updateOne({ code: couponCode, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } }) : Promise.resolve(null),
    ]);
    return fail(`"${map.get(entries[failedIdx][0])?.name}" এর স্টক শেষ হয়ে গেছে`, 409);
  }

  const order = await Order.create({
    orderNumber: `KH${1000 + seq}`,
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

  // Meta Conversions API — সার্ভার থেকে Purchase (ব্রাউজারের Pixel-এর সাথে একই event_id)
  const user = { ...userFromRequest(req), phone: d.phone, name: d.name, city: d.city, externalId: d.phone };
  const customData = metaCustomData({
    value: order.total ?? 0,
    orderId: order.orderNumber,
    items: items.map((i) => ({ id: String(i.product), name: i.name, price: i.price, quantity: i.quantity })),
  });
  // স্টক বদলেছে — দোকানের তথ্য নতুন করার চিহ্ন দেওয়া (পেজ পটভূমিতে আপডেট হয়, অর্ডার আটকায় না)
  refreshStoreData();
  // উত্তর পাঠানোর পরে Meta-তে ইভেন্ট পাঠানো
  after(async () => {
    await sendCapiEvents([{ eventName: "Purchase", eventId: `purchase_${order.orderNumber}`, eventSourceUrl: req.headers.get("referer") ?? undefined, user, customData }]);
  });
  return ok({ orderNumber: order.orderNumber, total: order.total }, 201);
});
