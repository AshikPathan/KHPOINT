import { requirePageAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/site";
import { PageHeader } from "@/components/admin/ui";
import { SeoClient } from "./Client";

export const metadata = { title: "SEO" };

export default async function SeoPage() {
  await requirePageAdmin("seo");
  return (
    <div>
      <PageHeader title="SEO" subtitle="Google-এ আপনার সাইট খুঁজে পাওয়ার জন্য" />
      <SeoClient initial={await getSettings()} siteUrl={siteUrl()} />
    </div>
  );
}
