"use client";

export async function api<T = unknown>(url: string, method: string, data?: unknown): Promise<T> {
  const r = await fetch(url, {
    method,
    headers: data !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: data !== undefined ? JSON.stringify(data) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) {
    window.location.href = "/admin/login";
    throw new Error("লগইন করুন");
  }
  if (!r.ok) throw new Error(j.error || "কিছু একটা সমস্যা হয়েছে");
  return j as T;
}

export type Uploaded = { url: string; publicId?: string };

/** আপলোডের নিয়ম — অ্যাডমিনে লেখা হিসেবেও দেখানো হয় */
export const UPLOAD_RULES = {
  maxInputMB: 20,
  maxUploadMB: 10,
  maxSide: 2400,
  text: "JPG, PNG বা WebP · সর্বোচ্চ ২০MB · বড় ছবি নিজে থেকে ছোট হয়ে যায়",
};

/**
 * বড় ছবি ব্রাউজারেই ছোট করা (সবচেয়ে লম্বা দিক ২৪০০px, WebP) — দ্রুত আপলোড, Cloudinary-র ১০MB সীমার নিচে।
 * স্বচ্ছ ব্যাকগ্রাউন্ড (PNG) WebP-তেও থাকে। GIF/SVG বা ছোট ছবি যেমন আছে তেমন যায়।
 */
export async function shrink(file: File): Promise<File> {
  if (/gif|svg/i.test(file.type)) return file;
  if (typeof createImageBitmap !== "function") return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, UPLOAD_RULES.maxSide / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size <= 1.5 * 1024 * 1024) {
      bmp.close?.();
      return file;
    }
    const w = Math.round(bmp.width * scale);
    const h = Math.round(bmp.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
    bmp.close?.();
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", 0.88));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file;
  }
}

/** Cloudinary-র ইংরেজি ত্রুটি বাংলায় */
function cloudinaryError(msg: string): string {
  if (/api_key/i.test(msg)) return "Cloudinary-র API Key ভুল বসানো হয়েছে। Vercel-এ CLOUDINARY_API_KEY-তে শুধু সংখ্যার চাবিটা দিন (Cloudinary → Settings → API Keys)।";
  if (/signature/i.test(msg)) return "Cloudinary-র API Secret ভুল। Vercel-এ CLOUDINARY_API_SECRET ঠিক করে Redeploy করুন।";
  if (/cloud_name|cloud name|not found/i.test(msg)) return "Cloudinary-র Cloud name ভুল। Vercel-এ CLOUDINARY_CLOUD_NAME ঠিক করুন।";
  if (/file size|too large/i.test(msg)) return "ছবিটা অনেক বড় — ১০MB-এর ছোট ছবি দিন।";
  if (/format|invalid image/i.test(msg)) return "এই ধরনের ফাইল চলবে না — JPG, PNG বা WebP ছবি দিন।";
  return `ছবি আপলোড হয়নি: ${msg}`;
}

export async function uploadImage(input: File): Promise<Uploaded> {
  if (!input.type.startsWith("image/")) throw new Error("শুধু ছবি আপলোড করা যাবে (JPG, PNG বা WebP)");
  if (input.size > UPLOAD_RULES.maxInputMB * 1024 * 1024) throw new Error("ছবির আকার ২০MB-এর কম হতে হবে");
  const file = await shrink(input);
  if (file.size > UPLOAD_RULES.maxUploadMB * 1024 * 1024) throw new Error("ছবিটা ছোট করার পরেও ১০MB-এর বেশি — অন্য ছবি দিন");
  const sign = await api<{ mode: string; cloudName?: string; apiKey?: string; timestamp?: number; signature?: string; folder?: string }>(
    "/api/admin/upload",
    "POST",
    {}
  );
  const fd = new FormData();
  fd.append("file", file);
  if (sign.mode === "cloudinary") {
    fd.append("api_key", sign.apiKey!);
    fd.append("timestamp", String(sign.timestamp));
    fd.append("signature", sign.signature!);
    fd.append("folder", sign.folder!);
    let r: Response;
    try {
      r = await fetch(`https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`, { method: "POST", body: fd });
    } catch {
      throw new Error("ইন্টারনেট সংযোগে সমস্যা — আবার চেষ্টা করুন");
    }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(cloudinaryError(j?.error?.message || String(r.status)));
    return { url: j.secure_url, publicId: j.public_id };
  }
  const r = await fetch("/api/admin/upload/local", { method: "POST", body: fd });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "ছবি আপলোড হয়নি");
  return j;
}
