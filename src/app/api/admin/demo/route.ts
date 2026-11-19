import { revalidatePath } from "next/cache";
import { dbConnect } from "@/lib/db";
import { fail, handler, ok } from "@/lib/api";
import { requireApiAdmin } from "@/lib/auth";
import { importDemo, removeDemo } from "@/lib/demo";


export const POST = handler(async () => {
  const a = await requireApiAdmin();
  if (a.role !== "admin") return fail("শুধু অ্যাডমিন এটা করতে পারবেন", 403);
  await dbConnect();
  const r = await importDemo();
  revalidatePath("/", "layout");
  return ok(r);
});

export const DELETE = handler(async () => {
  const a = await requireApiAdmin();
  if (a.role !== "admin") return fail("শুধু অ্যাডমিন এটা করতে পারবেন", 403);
  await dbConnect();
  const r = await removeDemo();
  revalidatePath("/", "layout");
  return ok(r);
});

