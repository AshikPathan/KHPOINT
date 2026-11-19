import mongoose from "mongoose";

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };

// Vercel-এ প্রতিটা অনুরোধে নতুন সংযোগ না খুলে আগের সংযোগ আবার ব্যবহার করা হয়
const g = globalThis as unknown as { _mongoose?: Cache };
const cache: Cache = g._mongoose ?? { conn: null, promise: null };
g._mongoose = cache;

export async function dbConnect() {
  if (cache.conn) return cache.conn;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI সেট করা নেই। .env ফাইল বা Vercel-এর Environment Variables দেখুন।");
  if (!cache.promise) {
    cache.promise = mongoose.connect(uri, { bufferCommands: false, maxPoolSize: 10, serverSelectionTimeoutMS: 8000 });
  }
  try {
    cache.conn = await cache.promise;
  } catch (e) {
    cache.promise = null;
    throw e;
  }
  return cache.conn;
}

/** Mongoose ডকুমেন্টকে সাধারণ JSON অবজেক্টে রূপান্তর (ক্লায়েন্ট কম্পোনেন্টে পাঠানোর জন্য) */
export function plain<T>(doc: unknown): T {
  return JSON.parse(JSON.stringify(doc)) as T;
}
