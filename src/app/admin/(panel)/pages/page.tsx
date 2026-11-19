import { requirePageAdmin } from "@/lib/auth";
import { Page } from "@/models/Page";
import { plain } from "@/lib/db";
import { PagesClient } from "./Client";

export const metadata = { title: "পেজ" };

export default async function PagesPage() {
  await requirePageAdmin("pages");
  return <PagesClient items={plain(await Page.find().sort({ createdAt: 1 }).lean())} />;
}
