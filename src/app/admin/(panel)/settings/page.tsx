import { requirePageAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { PageHeader } from "@/components/admin/ui";
import { SettingsClient } from "./Client";

export const metadata = { title: "সাইট সেটিং" };

export default async function SettingsPage() {
  await requirePageAdmin("settings");
  return (
    <div>
      <PageHeader title="সাইট সেটিং" />
      <SettingsClient initial={await getSettings()} />
    </div>
  );
}
