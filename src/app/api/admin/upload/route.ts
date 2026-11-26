import { cloudinaryProblem, signUpload } from "@/lib/cloudinary";
import { requireApiAdmin } from "@/lib/auth";
import { fail, handler, ok } from "@/lib/api";

// ব্রাউজার এই স্বাক্ষর নিয়ে সরাসরি Cloudinary-তে ছবি পাঠায় (Vercel-এর ৪.৫MB সীমা এড়াতে)
export const POST = handler(async () => {
  await requireApiAdmin();
  const problem = cloudinaryProblem();
  if (!problem) return ok({ mode: "cloudinary", ...signUpload() });
  // লোকালে পরীক্ষার সময় (Cloudinary একদম না থাকলে) কম্পিউটারেই ছবি রাখা
  const anySet = ["CLOUDINARY_URL", "CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"].some((k) => process.env[k]);
  if (process.env.NODE_ENV !== "production" && !anySet) return ok({ mode: "local" });
  return fail(problem, 500);
});
