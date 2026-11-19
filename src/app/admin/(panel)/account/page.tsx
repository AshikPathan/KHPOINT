import { requirePageAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import { AccountClient } from "./Client";

export const metadata = { title: "অ্যাকাউন্ট সেটিং" };

export default async function AccountPage() {
  const admin = await requirePageAdmin();
  return (
    <div>
      <PageHeader title="অ্যাকাউন্ট সেটিং" subtitle="প্রোফাইল, পাসওয়ার্ড ও ইমেইল" />
      <AccountClient name={admin.name} email={admin.email} avatar={admin.avatar} />
    </div>
  );
}
