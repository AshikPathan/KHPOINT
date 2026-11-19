import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { body, fail, handler, ok } from "@/lib/api";
import { checkPassword, hashPassword, requireApiAdmin, startSession } from "@/lib/auth";
import { passwordRule } from "@/lib/schemas";
import { emailLayout, sendEmail } from "@/lib/email";

export const POST = handler(async (req: Request) => {
  const admin = await requireApiAdmin();
  await dbConnect();
  const data = await body(req, z.object({ current: z.string(), password: passwordRule }));
  const user = await User.findById(admin._id);
  if (!user || !(await checkPassword(data.current, user.passwordHash))) return fail("বর্তমান পাসওয়ার্ড ভুল", 400);
  user.passwordHash = await hashPassword(data.password);
  // অন্য সব ডিভাইস থেকে লগআউট
  user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  await user.save();
  await startSession(String(user._id), user.tokenVersion);
  await sendEmail(
    user.email,
    "পাসওয়ার্ড পরিবর্তন হয়েছে — KH POINT",
    emailLayout("পাসওয়ার্ড পরিবর্তন হয়েছে", "<p>আপনার অ্যাডমিন অ্যাকাউন্টের পাসওয়ার্ড এইমাত্র পরিবর্তন করা হয়েছে। আপনি না করে থাকলে দ্রুত পাসওয়ার্ড রিসেট করুন।</p>")
  ).catch(() => {});
  return ok({ ok: true });
});
