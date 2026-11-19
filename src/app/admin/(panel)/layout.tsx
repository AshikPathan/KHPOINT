import type { Metadata } from "next";
import { requirePageAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { Sidebar } from "@/components/admin/Sidebar";
import { Order } from "@/models/Order";

export const metadata: Metadata = { title: { default: "অ্যাডমিন প্যানেল", template: "%s | অ্যাডমিন" }, robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requirePageAdmin();
  const [s, pending] = await Promise.all([getSettings(), Order.countDocuments({ status: "pending" })]);
  return (
    <div className="min-h-screen bg-gray-100">
      <Sidebar
        name={admin.name}
        email={admin.email}
        role={admin.role}
        permissions={admin.permissions}
        avatar={admin.avatar?.url}
        logoUrl={s.logo?.url}
        pending={pending}
      />
      <main className="p-4 md:p-8 lg:ml-64">{children}</main>
    </div>
  );
}
