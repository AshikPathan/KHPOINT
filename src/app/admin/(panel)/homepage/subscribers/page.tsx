import { requirePageAdmin } from "@/lib/auth";
import { Subscriber } from "@/models/Subscriber";
import { plain } from "@/lib/db";
import { SubscribersClient } from "./Client";

export default async function SubscribersPage() {
  await requirePageAdmin("homepage");
  return <SubscribersClient items={plain(await Subscriber.find().sort({ createdAt: -1 }).lean())} />;
}
