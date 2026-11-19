import { cloudinaryConfigured, signUpload } from "@/lib/cloudinary";
import { requireApiAdmin } from "@/lib/auth";
import { fail, handler, ok } from "@/lib/api";

// ব্রাউজার এই স্বাক্ষর নিয়ে সরাসরি Cloudinary-তে ছবি পাঠায় (Vercel-এর ৪.৫MB সীমা এড়াতে)
export const POST = handler(async () => {
  await requireApiAdmin();
  if (cloudinaryConfigured()) return ok({ mode: "cloudinary", ...signUpload() });
  if (process.env.NODE_ENV !== "production") return ok({ mode: "local" });
  return fail("Cloudinary সেটআপ করা নেই। Vercel-এ CLOUDINARY_* ভেরিয়েবলগুলো বসান।", 500);
});
