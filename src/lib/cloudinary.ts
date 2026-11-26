import "server-only";
import { v2 as cloudinary } from "cloudinary";

type Cfg = { cloudName: string; apiKey: string; apiSecret: string };

// মান থেকে বাড়তি ফাঁকা, উদ্ধৃতি চিহ্ন আর "NAME=" অংশ সরানো (ভুল করে পুরো লাইন বসালেও যেন চলে)
const clean = (v?: string) =>
  (v ?? "")
    .trim()
    .replace(/^[A-Z_]+=/, "")
    .replace(/^["']|["']$/g, "")
    .trim();

/** cloudinary://API_KEY:API_SECRET@CLOUD_NAME লিংক থেকে তিনটা মান বের করা */
function parseUrl(v: string): Cfg | null {
  const m = v.match(/cloudinary:\/\/([^:@\s]+):([^@\s]+)@([^/?\s]+)/);
  return m ? { apiKey: m[1], apiSecret: m[2], cloudName: m[3] } : null;
}

function readConfig(): Cfg {
  const url = clean(process.env.CLOUDINARY_URL);
  const fromUrl = url ? parseUrl(url) : null;
  let cfg: Cfg = {
    cloudName: clean(process.env.CLOUDINARY_CLOUD_NAME) || fromUrl?.cloudName || "",
    apiKey: clean(process.env.CLOUDINARY_API_KEY) || fromUrl?.apiKey || "",
    apiSecret: clean(process.env.CLOUDINARY_API_SECRET) || fromUrl?.apiSecret || "",
  };
  // কোনো ঘরে পুরো cloudinary:// লাইন বসানো থাকলে সেখান থেকে নেওয়া
  for (const v of [cfg.apiKey, cfg.apiSecret, cfg.cloudName]) {
    const p = v.includes("cloudinary://") ? parseUrl(v) : null;
    if (p) cfg = p;
  }
  return cfg;
}

/** চাবিগুলো ঠিকমতো বসানো আছে কি না — না থাকলে বাংলায় কারণ */
export function cloudinaryProblem(): string | null {
  const c = readConfig();
  const placeholder = (v: string) => /[<>]|your_|api_key|api_secret/i.test(v);
  if (!c.cloudName && !c.apiKey && !c.apiSecret) return "Cloudinary সেটআপ করা নেই। Vercel-এ CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY ও CLOUDINARY_API_SECRET বসান।";
  if (!c.cloudName || placeholder(c.cloudName) || !/^[a-z0-9_-]+$/i.test(c.cloudName))
    return "CLOUDINARY_CLOUD_NAME ভুল বা খালি — Cloudinary ড্যাশবোর্ডের Cloud name (যেমন dxyz123ab) বসান।";
  if (!c.apiKey || placeholder(c.apiKey) || !/^\d{6,20}$/.test(c.apiKey))
    return "CLOUDINARY_API_KEY ভুল বসানো হয়েছে — এটা শুধু সংখ্যা হবে (যেমন 123456789012345)। Cloudinary → Settings → API Keys থেকে কপি করুন। <your_api_key> লেখা উদাহরণ লাইন বসাবেন না।";
  if (!c.apiSecret || placeholder(c.apiSecret) || c.apiSecret.length < 10 || /\s/.test(c.apiSecret))
    return "CLOUDINARY_API_SECRET ভুল বা খালি — Cloudinary → Settings → API Keys-এ চোখের আইকনে চেপে আসল Secret কপি করুন।";
  return null;
}

export function cloudinaryConfigured() {
  return cloudinaryProblem() === null;
}

function configure() {
  const c = readConfig();
  cloudinary.config({ cloud_name: c.cloudName, api_key: c.apiKey, api_secret: c.apiSecret, secure: true });
  return { cl: cloudinary, c };
}

export const UPLOAD_FOLDER = clean(process.env.CLOUDINARY_FOLDER) || "khpoint";

/** ব্রাউজার থেকে সরাসরি Cloudinary-তে আপলোডের জন্য স্বাক্ষর তৈরি */
export function signUpload() {
  const { cl, c } = configure();
  const timestamp = Math.round(Date.now() / 1000);
  const params = { timestamp, folder: UPLOAD_FOLDER };
  const signature = cl.utils.api_sign_request(params, c.apiSecret);
  return { timestamp, folder: UPLOAD_FOLDER, signature, apiKey: c.apiKey, cloudName: c.cloudName };
}

/** Cloudinary-র সাথে সংযোগ পরীক্ষা (health পেজের জন্য) */
export async function cloudinaryCheck(): Promise<{ ok: boolean; message: string }> {
  const problem = cloudinaryProblem();
  if (problem) return { ok: false, message: problem };
  try {
    const { cl } = configure();
    await Promise.race([cl.api.ping(), new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 8000))]);
    return { ok: true, message: "ঠিক আছে ✅" };
  } catch (e) {
    const msg = String((e as { error?: { message?: string }; message?: string })?.error?.message ?? (e as Error)?.message ?? e);
    if (/api_key/i.test(msg)) return { ok: false, message: "API Key ভুল — Cloudinary → Settings → API Keys থেকে আবার কপি করুন" };
    if (/secret|signature/i.test(msg)) return { ok: false, message: "API Secret ভুল — Cloudinary থেকে আবার কপি করুন" };
    if (/cloud_name|not found|disabled/i.test(msg)) return { ok: false, message: "Cloud name ভুল — Cloudinary ড্যাশবোর্ড থেকে আবার কপি করুন" };
    return { ok: false, message: `যাচাই করা যায়নি: ${msg.slice(0, 150)}` };
  }
}

export async function deleteImage(publicId?: string | null) {
  if (!publicId || !cloudinaryConfigured()) return;
  try {
    await configure().cl.uploader.destroy(publicId);
  } catch (e) {
    console.error("Cloudinary ছবি মুছতে সমস্যা:", e);
  }
}

export async function deleteImages(ids: (string | undefined | null)[]) {
  await Promise.all(ids.filter(Boolean).map((id) => deleteImage(id)));
}
