import { requirePageAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { ContentClient } from "./Client";

export default async function ContentPage() {
  await requirePageAdmin("homepage");
  return <ContentClient initial={await getSettings()} />;
}
