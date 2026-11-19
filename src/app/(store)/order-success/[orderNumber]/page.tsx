import { OrderSuccessView } from "@/components/store/OrderSuccessView";

export const metadata = { title: "অর্ডার সফল হয়েছে", robots: { index: false } };

// পুরোনো লিংকের জন্য (নতুন অর্ডার /order-success?order= পেজে যায়)
export default async function OrderSuccess({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  return <OrderSuccessView orderNumber={decodeURIComponent(orderNumber)} />;
}
