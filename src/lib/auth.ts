import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { dbConnect } from "./db";
import { User } from "@/models/User";
import { SESSION_COOKIE, SESSION_DAYS, signSession, verifySession } from "./jwt";
import { can, type Permission } from "./permissions";

export type AdminUser = {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "staff";
  permissions: string[];
  avatar?: { url?: string; publicId?: string };
};

export const hashPassword = (p: string) => bcrypt.hash(p, 10);
export const checkPassword = (p: string, h: string) => bcrypt.compare(p, h);
export const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");
export const randomToken = () => crypto.randomBytes(32).toString("hex");
export const randomOtp = () => String(crypto.randomInt(100000, 1000000));

export async function startSession(userId: string, tokenVersion: number) {
  const token = await signSession({ sub: userId, v: tokenVersion });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function endSession() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

/** বর্তমান লগইন করা অ্যাডমিন (ডাটাবেস থেকে যাচাই করে) */
export const getAdmin = cache(async (): Promise<AdminUser | null> => {
  const jar = await cookies();
  const session = await verifySession(jar.get(SESSION_COOKIE)?.value);
  if (!session) return null;
  await dbConnect();
  const u = await User.findById(session.sub).lean();
  if (!u || !u.isActive || (u.tokenVersion ?? 0) !== session.v) return null;
  return {
    _id: String(u._id),
    name: u.name,
    email: u.email,
    role: u.role as "admin" | "staff",
    permissions: u.permissions ?? [],
    avatar: u.avatar ? { url: u.avatar.url ?? undefined, publicId: u.avatar.publicId ?? undefined } : undefined,
  };
});

/** পেজের জন্য: লগইন না থাকলে লগইন পেজে, অনুমতি না থাকলে ড্যাশবোর্ডে পাঠায় */
export async function requirePageAdmin(p?: Permission): Promise<AdminUser> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  if (p && !can(admin, p)) redirect("/admin?denied=1");
  return admin;
}

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** API-র জন্য: লগইন ও অনুমতি যাচাই */
export async function requireApiAdmin(p?: Permission): Promise<AdminUser> {
  const admin = await getAdmin();
  if (!admin) throw new HttpError(401, "লগইন করুন");
  if (p && !can(admin, p)) throw new HttpError(403, "এই কাজের অনুমতি আপনার নেই");
  return admin;
}
