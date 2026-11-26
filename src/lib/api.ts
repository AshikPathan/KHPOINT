import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { HttpError } from "./auth";
import { EmailError } from "./email";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/** API হ্যান্ডলারের ভুলগুলো এক জায়গায় সামলানো */
export function handler<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (e) {
      if (e instanceof HttpError) return fail(e.message, e.status);
      if (e instanceof EmailError) return fail(e.message, 502);
      if (e instanceof ZodError) return fail(e.issues[0]?.message ?? "তথ্য সঠিক নয়", 422);
      const err = e as { code?: number; keyValue?: Record<string, unknown> };
      if (err?.code === 11000) {
        const field = Object.keys(err.keyValue ?? {})[0];
        return fail(field === "slug" ? "এই লিংক (slug) আগেই ব্যবহার হয়েছে" : "এই তথ্য আগেই আছে", 409);
      }
      console.error(e);
      return fail("সার্ভারে সমস্যা হয়েছে, আবার চেষ্টা করুন", 500);
    }
  };
}

export async function body<T>(req: Request, schema: ZodType<T>): Promise<T> {
  const json = await req.json().catch(() => ({}));
  return schema.parse(json);
}

export const isObjectId = (id: string) => /^[a-f\d]{24}$/i.test(id);
