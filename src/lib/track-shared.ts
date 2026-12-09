// ব্রাউজার ও সার্ভার দুই জায়গায় ব্যবহারের জন্য ইভেন্টের তথ্য সাজানো

export type TrackItem = { id: string; name: string; price: number; quantity: number };
export type TrackPayload = { value?: number; items?: TrackItem[]; orderId?: string };

export const META_EVENTS = ["PageView", "ViewContent", "AddToCart", "InitiateCheckout", "Purchase", "Contact"] as const;
export type MetaEventName = (typeof META_EVENTS)[number];

/** GTM / GA4-এর নাম */
export const GA_EVENT: Record<MetaEventName, string> = {
  PageView: "page_view",
  ViewContent: "view_item",
  AddToCart: "add_to_cart",
  InitiateCheckout: "begin_checkout",
  Purchase: "purchase",
  Contact: "generate_lead",
};

/** Meta-র custom_data */
export function metaCustomData(p: TrackPayload): Record<string, unknown> | undefined {
  if (!p.items?.length && p.value === undefined) return undefined;
  const items = p.items ?? [];
  return {
    currency: "BDT",
    value: p.value ?? items.reduce((s, i) => s + i.price * i.quantity, 0),
    content_type: "product",
    content_ids: items.map((i) => i.id),
    contents: items.map((i) => ({ id: i.id, quantity: i.quantity, item_price: i.price })),
    num_items: items.reduce((s, i) => s + i.quantity, 0),
    ...(items.length === 1 ? { content_name: items[0].name } : {}),
    ...(p.orderId ? { order_id: p.orderId } : {}),
  };
}

/** GA4 ধরনের ecommerce তথ্য (GTM-এর জন্য) */
export function gaEcommerce(p: TrackPayload) {
  const items = p.items ?? [];
  return {
    currency: "BDT",
    value: p.value ?? items.reduce((s, i) => s + i.price * i.quantity, 0),
    items: items.map((i) => ({ item_id: i.id, item_name: i.name, price: i.price, quantity: i.quantity })),
    ...(p.orderId ? { transaction_id: p.orderId } : {}),
  };
}
