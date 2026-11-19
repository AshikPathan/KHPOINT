import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { body, fail, handler, ok } from "@/lib/api";
import { hashPassword, sha256 } from "@/lib/auth";
import { passwordRule } from "@/lib/schemas";

export const POST = handler(async (req: Request) => {
  await dbConnect();
  const { token, password } = await body(req, z.object({ token: z.string().min(10), password: passwordRule }));
  const user = await User.findOne({ resetTokenHash: sha256(token), resetExpires: { $gt: new Date() } });
  if (!user) return fail("লিংকটি সঠিক নয় বা মেয়াদ শেষ হয়ে গেছে", 400);
  user.passwordHash = await hashPassword(password);
  user.resetTokenHash = undefined;
  user.resetExpires = undefined;
  user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  await user.save();
  return ok({ ok: true });
});
