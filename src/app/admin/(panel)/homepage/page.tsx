import { requirePageAdmin } from "@/lib/auth";
import { Banner } from "@/models/Banner";
import { plain } from "@/lib/db";
import { BannersClient } from "./BannersClient";

export default async function HeroBanners() {
  await requirePageAdmin("homepage");
  const items = await Banner.find({ type: "hero" }).sort({ order: 1, createdAt: 1 }).lean();
  return <BannersClient items={plain(items)} type="hero" />;
}
