import { requirePageAdmin } from "@/lib/auth";
import { User } from "@/models/User";
import { plain } from "@/lib/db";
import { StaffClient } from "./Client";

export const metadata = { title: "স্টাফ" };

export default async function StaffPage() {
  const me = await requirePageAdmin("staff");
  const users = await User.find().select("name email role permissions isActive lastLoginAt").sort({ createdAt: 1 }).lean();
  return <StaffClient items={plain(users)} meId={me._id} />;
}
