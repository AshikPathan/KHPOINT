import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { body, fail, handler, ok } from "@/lib/api";
import { checkPassword, startSession } from "@/lib/auth";

const schema = z.object({ email: z.string().trim().toLowerCase(), password: z.string() });

export const POST = handler(async (req: Request) => {
  await dbConnect();
  const { email, password } = await body(req, schema);
  const user = await User.findOne({ email });
  if (!user || !(await checkPassword(password, user.passwordHash))) return fail("ইমেইল বা পাসওয়ার্ড ভুল", 401);
  if (!user.isActive) return fail("এই অ্যাকাউন্ট বন্ধ করা আছে", 403);
  user.lastLoginAt = new Date();
  await user.save();
  await startSession(String(user._id), user.tokenVersion ?? 0);
  return ok({ ok: true });
});
