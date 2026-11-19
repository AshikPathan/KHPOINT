import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { body, fail, handler, ok } from "@/lib/api";
import { checkPassword, randomOtp, requireApiAdmin, sha256 } from "@/lib/auth";
import { emailRule } from "@/lib/schemas";
import { emailConfigured, emailLayout, sendEmail } from "@/lib/email";

// ধাপ ১: নতুন ইমেইলে যাচাই কোড পাঠানো
export const POST = handler(async (req: Request) => {
  const admin = await requireApiAdmin();
  await dbConnect();
  const data = await body(req, z.object({ email: emailRule, password: z.string() }));
  const user = await User.findById(admin._id);
  if (!user || !(await checkPassword(data.password, user.passwordHash))) return fail("পাসওয়ার্ড ভুল", 400);
  if (data.email === user.email) return fail("এটাই আপনার বর্তমান ইমেইল", 400);
  if (await User.exists({ email: data.email })) return fail("এই ইমেইল অন্য অ্যাকাউন্টে ব্যবহার হচ্ছে", 409);
  if (!emailConfigured() && process.env.NODE_ENV === "production")
    return fail("ইমেইল পাঠানোর সার্ভিস সেটআপ করা নেই (SMTP)। আগে সেটি সেটআপ করুন।", 500);
  const otp = randomOtp();
  user.pendingEmail = data.email;
  user.emailOtpHash = sha256(otp);
  user.emailOtpExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();
  await sendEmail(
    data.email,
    "ইমেইল যাচাই কোড — KH POINT",
    emailLayout("ইমেইল যাচাই", `<p>আপনার যাচাই কোড:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px">${otp}</p><p>কোডটি ১৫ মিনিট কাজ করবে।</p>`)
  );
  return ok({ ok: true });
});

// ধাপ ২: কোড দিয়ে নিশ্চিত করা
export const PUT = handler(async (req: Request) => {
  const admin = await requireApiAdmin();
  await dbConnect();
  const { otp } = await body(req, z.object({ otp: z.string().trim().length(6, "৬ অঙ্কের কোড দিন") }));
  const user = await User.findById(admin._id);
  if (!user?.pendingEmail || !user.emailOtpHash || !user.emailOtpExpires || user.emailOtpExpires < new Date())
    return fail("কোডের মেয়াদ শেষ, আবার চেষ্টা করুন", 400);
  if (user.emailOtpHash !== sha256(otp)) return fail("কোড সঠিক নয়", 400);
  if (await User.exists({ email: user.pendingEmail, _id: { $ne: user._id } })) return fail("এই ইমেইল অন্য অ্যাকাউন্টে ব্যবহার হচ্ছে", 409);
  const oldEmail = user.email;
  user.email = user.pendingEmail;
  user.pendingEmail = undefined;
  user.emailOtpHash = undefined;
  user.emailOtpExpires = undefined;
  await user.save();
  await sendEmail(
    oldEmail,
    "ইমেইল পরিবর্তন হয়েছে — KH POINT",
    emailLayout("ইমেইল পরিবর্তন হয়েছে", `<p>আপনার অ্যাডমিন অ্যাকাউন্টের ইমেইল পরিবর্তন করে <b>${user.email}</b> করা হয়েছে। আপনি না করে থাকলে দ্রুত যোগাযোগ করুন।</p>`)
  ).catch(() => {});
  return ok({ ok: true, email: user.email });
});
