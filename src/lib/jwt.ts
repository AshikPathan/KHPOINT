import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "kh_admin";
export const SESSION_DAYS = 7;

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) {
    if (process.env.NODE_ENV === "production") throw new Error("JWT_SECRET কমপক্ষে ৩২ অক্ষরের হতে হবে");
    return new TextEncoder().encode("dev-only-secret-change-me-dev-only-secret");
  }
  return new TextEncoder().encode(s);
}

export type SessionPayload = { sub: string; v: number };

export async function signSession(p: SessionPayload) {
  return new SignJWT({ v: p.v })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(p.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secret());
}

export async function verifySession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;
    return { sub: payload.sub, v: Number(payload.v ?? 0) };
  } catch {
    return null;
  }
}
