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

export async function uploadImage(file: File): Promise<Uploaded> {
  if (!file.type.startsWith("image/")) throw new Error("শুধু ছবি আপলোড করা যাবে");
  if (file.size > 10 * 1024 * 1024) throw new Error("ছবির আকার ১০MB এর কম হতে হবে");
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
    const r = await fetch(`https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`, { method: "POST", body: fd });
    const j = await r.json();
    if (!r.ok) throw new Error(j?.error?.message || "ছবি আপলোড হয়নি");
    return { url: j.secure_url, publicId: j.public_id };
  }
  const r = await fetch("/api/admin/upload/local", { method: "POST", body: fd });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || "ছবি আপলোড হয়নি");
  return j;
}
