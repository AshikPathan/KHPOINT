import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { requireApiAdmin } from "@/lib/auth";
import { fail, handler, ok } from "@/lib/api";

// শুধু লোকাল ডেভেলপমেন্টের জন্য (Cloudinary ছাড়া পরীক্ষা করতে)
export const POST = handler(async (req: Request) => {
  if (process.env.NODE_ENV === "production") return fail("উপলব্ধ নয়", 404);
  await requireApiAdmin();
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return fail("ফাইল পাওয়া যায়নি");
  if (!file.type.startsWith("image/")) return fail("শুধু ছবি আপলোড করা যাবে");
  const ext = (file.name.split(".").pop() || "jpg").replace(/[^a-z0-9]/gi, "").slice(0, 5);
  const name = `${crypto.randomBytes(8).toString("hex")}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return ok({ url: `/uploads/${name}`, publicId: "" });
});
