import { requirePageAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { dbConnect } from "@/lib/db";
import { Setting } from "@/models/Setting";
import { PageHeader } from "@/components/admin/ui";
import { TrackingClient } from "./Client";

export const metadata = { title: "ট্র্যাকিং" };

export default async function TrackingPage() {
  await requirePageAdmin("seo");
  const s = await getSettings();
  await dbConnect();
  const secrets = await Setting.findOne({ key: "secrets" }).lean();
  const hasToken = Boolean((secrets?.data as { metaCapiToken?: string } | undefined)?.metaCapiToken);
  return (
    <div>
      <PageHeader title="ট্র্যাকিং" subtitle="Meta Pixel, Conversions API ও Google Tag Manager — আইডি বসালেই সাইটের সব পেজে চালু হবে" />
      <TrackingClient
        initial={{ ...s.tracking, metaPixelId: s.tracking.metaPixelId || s.seo.fbPixelId || "" }}
        hasToken={hasToken}
        envToken={!hasToken && Boolean(process.env.META_CAPI_TOKEN)}
      />
    </div>
  );
}
