import "server-only";
import crypto from "crypto";
import { getSettings } from "./settings";
import { getCapiToken, validPixelId } from "./tracking-config";

// Meta Graph API সংস্করণ — Meta পুরোনো সংস্করণ বন্ধ করলে এখানে বদলালেই হবে
const GRAPH_VERSION = "v23.0";

const sha256 = (v: string) => crypto.createHash("sha256").update(v.trim().toLowerCase()).digest("hex");

/** বাংলাদেশি নম্বর Meta-র নিয়মে: দেশের কোডসহ শুধু সংখ্যা (8801XXXXXXXXX) */
function normalizePhone(phone: string) {
  const d = phone.replace(/\D/g, "");
  if (d.startsWith("880")) return d;
  if (d.startsWith("0")) return "88" + d;
  return d;
}

export type CapiUser = {
  ip?: string | null;
  userAgent?: string | null;
  fbp?: string | null;
  fbc?: string | null;
  phone?: string;
  name?: string;
  city?: string;
  externalId?: string;
};

export type CapiEvent = {
  eventName: string;
  eventId: string;
  eventSourceUrl?: string;
  user: CapiUser;
  customData?: Record<string, unknown>;
};

function buildUserData(u: CapiUser) {
  const data: Record<string, unknown> = { country: [sha256("bd")] };
  if (u.ip) data.client_ip_address = u.ip;
  if (u.userAgent) data.client_user_agent = u.userAgent;
  if (u.fbp) data.fbp = u.fbp;
  if (u.fbc) data.fbc = u.fbc;
  if (u.phone) data.ph = [sha256(normalizePhone(u.phone))];
  if (u.name) {
    const [first, ...rest] = u.name.trim().split(/\s+/);
    if (first) data.fn = [sha256(first)];
    if (rest.length) data.ln = [sha256(rest.join(" "))];
  }
  if (u.city) data.ct = [sha256(u.city.replace(/\s+/g, ""))];
  if (u.externalId) data.external_id = [sha256(u.externalId)];
  return data;
}

export type CapiResult = { ok: boolean; skipped?: string; response?: unknown };

/** সার্ভার থেকে Meta-তে ইভেন্ট পাঠানো (Conversions API) */
export async function sendCapiEvents(events: CapiEvent[], opts: { testEventCode?: string } = {}): Promise<CapiResult> {
  try {
    return await sendCapiEventsInner(events, opts);
  } catch (e) {
    // ট্র্যাকিংয়ের সমস্যায় সাইটের কাজ যেন না থামে
    console.error("Meta CAPI:", e);
    return { ok: false, response: { error: String(e) } };
  }
}

async function sendCapiEventsInner(events: CapiEvent[], opts: { testEventCode?: string }): Promise<CapiResult> {
  const s = await getSettings();
  const t = s.tracking;
  const pixelId = (t.metaPixelId || s.seo.fbPixelId || "").trim();
  if (!t.metaPixelEnabled || !t.capiEnabled) return { ok: false, skipped: "Conversions API বন্ধ আছে" };
  if (!validPixelId(pixelId)) return { ok: false, skipped: "Pixel ID বসানো নেই" };
  const token = await getCapiToken();
  if (!token) return { ok: false, skipped: "Access Token বসানো নেই" };

  const testCode = (opts.testEventCode ?? t.testEventCode ?? "").trim();
  const payload = {
    data: events.map((e) => ({
      event_name: e.eventName,
      event_time: Math.floor(Date.now() / 1000),
      event_id: e.eventId,
      action_source: "website",
      event_source_url: e.eventSourceUrl,
      user_data: buildUserData(e.user),
      custom_data: e.customData,
    })),
    ...(testCode ? { test_event_code: testCode } : {}),
  };

  try {
    const res = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${pixelId}/events?access_token=${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) console.error("Meta CAPI error:", JSON.stringify(json).slice(0, 500));
    return { ok: res.ok, response: json };
  } catch (e) {
    console.error("Meta CAPI request failed:", e);
    return { ok: false, response: { error: String(e) } };
  }
}

/** রিকোয়েস্ট থেকে ব্যবহারকারীর IP, ব্রাউজার ও Meta কুকি বের করা */
export function userFromRequest(req: Request): CapiUser {
  const h = req.headers;
  const cookies = Object.fromEntries(
    (h.get("cookie") ?? "")
      .split(";")
      .map((c) => c.trim().split("="))
      .filter((p) => p.length >= 2)
      .map(([k, ...v]) => [k, decodeURIComponent(v.join("="))])
  );
  return {
    ip: (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip"),
    userAgent: h.get("user-agent"),
    fbp: cookies._fbp,
    fbc: cookies._fbc,
  };
}
