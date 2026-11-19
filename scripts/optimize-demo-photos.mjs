// নমুনা ছবির ছোট WebP সংস্করণ তৈরি (দ্রুত লোডের জন্য)। চালাতে: node scripts/optimize-demo-photos.mjs
import sharp from "sharp";
import { readdirSync } from "fs";
import path from "path";

const dir = path.join(process.cwd(), "public/demo/photos");
for (const f of readdirSync(dir).filter((f) => f.endsWith(".jpg"))) {
  const base = path.join(dir, f.replace(/\.jpg$/, ""));
  const src = path.join(dir, f);
  await sharp(src).webp({ quality: 74 }).toFile(`${base}.webp`);
  await sharp(src).resize({ width: 420, withoutEnlargement: true }).webp({ quality: 72 }).toFile(`${base}-400.webp`);
}
console.log("done");
