import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { body, handler, ok } from "@/lib/api";
import { randomToken, sha256 } from "@/lib/auth";
import { emailLayout, sendEmail } from "@/lib/email";
import { siteUrl } from "@/lib/site";

export const POST = handler(async (req: Request) => {
  await dbConnect();
  const { email } = await body(req, z.object({ email: z.string().trim().toLowerCase() }));
  const user = await User.findOne({ email, isActive: true });
  if (user) {
    const token = randomToken();
    user.resetTokenHash = sha256(token);
    user.resetExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    const link = `${siteUrl(req)}/admin/reset-password?token=${token}`;
    await sendEmail(
      user.email,
      "পাসওয়ার্ড রিসেট — KH POINT",
      emailLayout(
        "পাসওয়ার্ড রিসেট",
        `<p>নতুন পাসওয়ার্ড সেট করতে নিচের লিংকে যান। লিংকটি ৩০ মিনিট কাজ করবে।</p>
         <p><a href="${link}" style="background:#0F3D2E;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">পাসওয়ার্ড রিসেট করুন</a></p>
         <p style="color:#6b7280;font-size:13px">আপনি অনুরোধ না করে থাকলে এই ইমেইলটি এড়িয়ে যান।</p>`
      )
    );
  }
  // ইমেইলটি আছে কি না তা প্রকাশ না করতে সবসময় একই উত্তর
  return ok({ ok: true });
});
