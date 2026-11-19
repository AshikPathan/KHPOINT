import { requirePageAdmin } from "@/lib/auth";
import { Coupon } from "@/models/Coupon";
import { plain } from "@/lib/db";
import { CouponsClient } from "./Client";

export const metadata = { title: "কুপন" };

export default async function CouponsPage() {
  await requirePageAdmin("coupons");
  return <CouponsClient items={plain(await Coupon.find().sort({ createdAt: -1 }).lean())} />;
}
