import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { body, fail, handler, ok } from "@/lib/api";
import { hashPassword, requireApiAdmin } from "@/lib/auth";
import { staffSchema } from "@/lib/schemas";
import { PERMISSIONS } from "@/lib/permissions";

export const POST = handler(async (req: Request) => {
  await requireApiAdmin("staff");
  await dbConnect();
  const d = await body(req, staffSchema);
  if (!d.password) return fail("পাসওয়ার্ড দিন");
  const user = await User.create({
    name: d.name,
    email: d.email,
    role: d.role,
    permissions: d.permissions.filter((p) => p in PERMISSIONS),
    isActive: d.isActive,
    passwordHash: await hashPassword(d.password),
  });
  return ok({ _id: user._id }, 201);
});
