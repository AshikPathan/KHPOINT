import "server-only";
import { v2 as cloudinary } from "cloudinary";

export function cloudinaryConfigured() {
  return Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
}

function configure() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return cloudinary;
}

export const UPLOAD_FOLDER = process.env.CLOUDINARY_FOLDER || "khpoint";

/** ব্রাউজার থেকে সরাসরি Cloudinary-তে আপলোডের জন্য স্বাক্ষর তৈরি */
export function signUpload() {
  const c = configure();
  const timestamp = Math.round(Date.now() / 1000);
  const params = { timestamp, folder: UPLOAD_FOLDER };
  const signature = c.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET!);
  return { timestamp, folder: UPLOAD_FOLDER, signature, apiKey: process.env.CLOUDINARY_API_KEY!, cloudName: process.env.CLOUDINARY_CLOUD_NAME! };
}

export async function deleteImage(publicId?: string | null) {
  if (!publicId || !cloudinaryConfigured()) return;
  try {
    await configure().uploader.destroy(publicId);
  } catch (e) {
    console.error("Cloudinary ছবি মুছতে সমস্যা:", e);
  }
}

export async function deleteImages(ids: (string | undefined | null)[]) {
  await Promise.all(ids.filter(Boolean).map((id) => deleteImage(id)));
}
