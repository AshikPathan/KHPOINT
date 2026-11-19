import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { body, fail, handler, ok } from "@/lib/api";
import { emailRule, passwordRule } from "@/lib/schemas";
import { hashPassword, startSession } from "@/lib/auth";
import { seedDefaults } from "@/lib/seed";

const schema = z.object({
  name: z.string().trim().min(1, "নাম দিন"),
  email: emailRule,
  password: passwordRule,
  setupKey: z.string().default(""),
  demo: z.boolean().default(true),
});

// প্রথম অ্যাডমিন তৈরি — শুধু তখনই চলবে যখন কোনো ইউজার নেই
export const POST = handler(async (req: Request) => {
  await dbConnect();
  if ((await User.countDocuments()) > 0) return fail("অ্যাডমিন আগেই তৈরি হয়েছে", 403);
  const data = await body(req, schema);
  const key = process.env.SETUP_KEY;
  if (process.env.NODE_ENV === "production" && !key) return fail("সার্ভারে SETUP_KEY সেট করা নেই", 500);
  if (key && data.setupKey !== key) return fail("সেটআপ কী সঠিক নয়", 403);
  const user = await User.create({
    name: data.name,
    email: data.email,
    passwordHash: await hashPassword(data.password),
    role: "admin",
  });
  await seedDefaults(data.demo);
  await startSession(String(user._id), 0);
  return ok({ ok: true });
});
