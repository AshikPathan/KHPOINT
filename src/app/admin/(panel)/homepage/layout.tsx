import { requirePageAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import { HomepageTabs } from "./Tabs";

export const metadata = { title: "হোমপেজ" };

export default async function HomepageLayout({ children }: { children: React.ReactNode }) {
  await requirePageAdmin("homepage");
  return (
    <div>
      <PageHeader title="হোমপেজ ম্যানেজমেন্ট" subtitle="হোমপেজে যা দেখায় তা এখান থেকে বদলান" />
      <HomepageTabs />
      {children}
    </div>
  );
}
