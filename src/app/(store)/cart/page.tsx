import { CartView } from "@/components/store/CartView";
import { getSettings } from "@/lib/settings";

export const metadata = { title: "শপিং কার্ট", robots: { index: false } };

export default async function CartPage() {
  const s = await getSettings();
  return <CartView freeShippingMin={s.delivery.freeShippingMin} />;
}
