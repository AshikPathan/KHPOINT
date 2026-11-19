import { requirePageAdmin } from "@/lib/auth";

export const metadata = { robots: { index: false } };

export default async function PrintLayout({ children }: { children: React.ReactNode }) {
  await requirePageAdmin("orders");
  return <div className="min-h-screen bg-white">{children}</div>;
}
