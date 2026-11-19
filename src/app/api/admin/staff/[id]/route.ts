import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { body, fail, handler, isObjectId, ok } from "@/lib/api";
import { hashPassword, requireApiAdmin } from "@/lib/auth";
import { staffSchema } from "@/lib/schemas";
import { PERMISSIONS } from "@/lib/permissions";

type Ctx = { params: Promise<{ id: string }> };

async function otherActiveAdmins(id: string) {
  return User.countDocuments({ role: "admin", isActive: true, _id: { $ne: id } });
}

export const PATCH = handler(async (req: Request, ctx: Ctx) => {
  const me = await requireApiAdmin("staff");
  const { id } = await ctx.params;
  if (!isObjectId(id)) return fail("পাওয়া যায়নি", 404);
  await dbConnect();
  const d = await body(req, staffSchema);
  const user = await User.findById(id);
  if (!user) return fail("পাওয়া যায়নি", 404);
  const losesAdmin = user.role === "admin" && (d.role !== "admin" || !d.isActive);
  if (losesAdmin && (await otherActiveAdmins(id)) === 0) return fail("অন্তত একজন সক্রিয় অ্যাডমিন থাকতে হবে");
  if (id === me._id && !d.isActive) return fail("নিজের অ্যাকাউন্ট বন্ধ করা যাবে না");
  if (d.email !== user.email && (await User.exists({ email: d.email, _id: { $ne: id } }))) return fail("এই ইমেইল অন্য অ্যাকাউন্টে আছে", 409);

  const revoke = Boolean(d.password) || (user.isActive && !d.isActive) || d.email !== user.email;
  user.name = d.name;
  user.email = d.email;
  user.role = d.role;
  user.permissions = d.permissions.filter((p) => p in PERMISSIONS);
  user.isActive = d.isActive;
  if (d.password) user.passwordHash = await hashPassword(d.password);
  if (revoke) user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  await user.save();
  return ok({ ok: true });
});

export const DELETE = handler(async (_req: Request, ctx: Ctx) => {
  const me = await requireApiAdmin("staff");
  const { id } = await ctx.params;
  if (!isObjectId(id)) return fail("পাওয়া যায়নি", 404);
  if (id === me._id) return fail("নিজের অ্যাকাউন্ট ডিলিট করা যাবে না");
  await dbConnect();
  const user = await User.findById(id);
  if (!user) return fail("পাওয়া যায়নি", 404);
  if (user.role === "admin" && (await otherActiveAdmins(id)) === 0) return fail("অন্তত একজন সক্রিয় অ্যাডমিন থাকতে হবে");
  await user.deleteOne();
  return ok({ ok: true });
});
