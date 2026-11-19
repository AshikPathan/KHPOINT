import "server-only";
import type { Model } from "mongoose";
import type { ZodType } from "zod";
import { revalidatePath } from "next/cache";
import { dbConnect } from "./db";
import { requireApiAdmin } from "./auth";
import { body, fail, handler, isObjectId, ok } from "./api";
import type { Permission } from "./permissions";

type Opts<T> = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: Model<any>;
  permission: Permission;
  schema: ZodType<T>;
  prepare?: (data: T, id?: string) => Promise<Record<string, unknown>> | Record<string, unknown>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onDelete?: (doc: any) => Promise<void>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onUpdate?: (before: any, after: Record<string, unknown>) => Promise<void>;
};

function refresh() {
  revalidatePath("/", "layout");
}

/** সাধারণ তৈরি/এডিট/ডিলিট API একবারে বানানোর সহায়ক */
export function collectionRoutes<T>(o: Opts<T>) {
  return {
    POST: handler(async (req: Request) => {
      await requireApiAdmin(o.permission);
      await dbConnect();
      const data = await body(req, o.schema);
      const doc = await o.model.create(o.prepare ? await o.prepare(data) : data);
      refresh();
      return ok(doc, 201);
    }),
  };
}

type Ctx = { params: Promise<{ id: string }> };

export function itemRoutes<T>(o: Opts<T>) {
  return {
    PATCH: handler(async (req: Request, ctx: Ctx) => {
      await requireApiAdmin(o.permission);
      const { id } = await ctx.params;
      if (!isObjectId(id)) return fail("পাওয়া যায়নি", 404);
      await dbConnect();
      const before = await o.model.findById(id).lean();
      if (!before) return fail("পাওয়া যায়নি", 404);
      const data = await body(req, o.schema);
      const update = o.prepare ? await o.prepare(data, id) : (data as Record<string, unknown>);
      const doc = await o.model.findByIdAndUpdate(id, update, { new: true, runValidators: true });
      if (o.onUpdate) await o.onUpdate(before, update);
      refresh();
      return ok(doc);
    }),
    DELETE: handler(async (_req: Request, ctx: Ctx) => {
      await requireApiAdmin(o.permission);
      const { id } = await ctx.params;
      if (!isObjectId(id)) return fail("পাওয়া যায়নি", 404);
      await dbConnect();
      const doc = await o.model.findByIdAndDelete(id).lean();
      if (!doc) return fail("পাওয়া যায়নি", 404);
      if (o.onDelete) await o.onDelete(doc);
      refresh();
      return ok({ ok: true });
    }),
  };
}

/** পুরোনো আর নতুন ছবির তালিকা মিলিয়ে বাদ পড়া ছবিগুলোর publicId বের করা */
export function removedImageIds(before: unknown[], after: unknown[]): string[] {
  const keep = new Set(after.map((i) => (i as { publicId?: string })?.publicId).filter(Boolean));
  return before
    .map((i) => (i as { publicId?: string })?.publicId)
    .filter((id): id is string => Boolean(id) && !keep.has(id));
}
