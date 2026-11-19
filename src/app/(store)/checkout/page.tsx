import { CheckoutForm } from "@/components/store/CheckoutForm";
import { getSettings } from "@/lib/settings";

export const metadata = { title: "চেকআউট", robots: { index: false } };

export default async function CheckoutPage() {
  const s = await getSettings();
  return <CheckoutForm delivery={s.delivery} payment={s.payment} />;
}
