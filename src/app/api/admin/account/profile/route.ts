import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { body, handler, ok } from "@/lib/api";
import { requireApiAdmin } from "@/lib/auth";
import { imageSchema } from "@/lib/schemas";
import { deleteImage } from "@/lib/cloudinary";

export const PATCH = handler(async (req: Request) => {
  const admin = await requireApiAdmin();
  await dbConnect();
  const data = await body(
    req,
    z.object({ name: z.string().trim().min(1, "নাম দিন").max(100), avatar: imageSchema.partial().nullable().optional() })
  );
  const old = admin.avatar?.publicId;
  if (old && old !== data.avatar?.publicId) await deleteImage(old);
  await User.updateOne({ _id: admin._id }, { name: data.name, avatar: data.avatar ?? null });
  return ok({ ok: true });
});
