import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { cloudinaryCheck } from "@/lib/cloudinary";
import { emailCheck } from "@/lib/email";

export const dynamic = "force-dynamic";

// MongoDB Atlas অঞ্চল → সবচেয়ে কাছের Vercel অঞ্চল
const VERCEL_FOR: Record<string, string> = {
  AP_SOUTH_1: "bom1 (মুম্বাই)",
  AP_SOUTHEAST_1: "sin1 (সিঙ্গাপুর)",
  AP_NORTHEAST_1: "hnd1 (টোকিও)",
  AP_NORTHEAST_2: "icn1 (সিউল)",
  AP_SOUTHEAST_2: "syd1 (সিডনি)",
  EU_CENTRAL_1: "fra1 (ফ্রাঙ্কফুর্ট)",
  EU_WEST_1: "dub1 (ডাবলিন)",
  EU_WEST_2: "lhr1 (লন্ডন)",
  US_EAST_1: "iad1 (ওয়াশিংটন)",
  US_EAST_2: "cle1 (ক্লিভল্যান্ড)",
  US_WEST_2: "pdx1 (পোর্টল্যান্ড)",
  ME_CENTRAL_1: "dxb1 (দুবাই)",
  ASIA_SOUTH1: "bom1 (মুম্বাই)",
  ASIA_SOUTHEAST1: "sin1 (সিঙ্গাপুর)",
  CENTRAL_INDIA: "bom1 (মুম্বাই)",
  SOUTHEAST_ASIA: "sin1 (সিঙ্গাপুর)",
};

// সেটআপ যাচাই: কোন সেটিং বসানো আছে আর ডাটাবেসে যুক্ত হচ্ছে কি না (গোপন মান দেখায় না)
export async function GET() {
  const has = (k: string) => Boolean(process.env[k]?.trim());
  const [cloud, mail] = await Promise.all([cloudinaryCheck(), emailCheck()]);
  const env = {
    MONGODB_URI: has("MONGODB_URI") ? "আছে" : "নেই ❌",
    JWT_SECRET: !has("JWT_SECRET") ? "নেই ❌" : (process.env.JWT_SECRET!.length < 32 ? "আছে, কিন্তু ৩২ অক্ষরের কম ❌" : "আছে"),
    SETUP_KEY: has("SETUP_KEY") ? "আছে" : "নেই ❌",
    CLOUDINARY: cloud.ok ? "আছে, চাবি সঠিক ✅" : `সমস্যা ❌ — ${cloud.message}`,
    EMAIL_SMTP: mail.message,
  };

  let database = "পরীক্ষা হয়নি";
  let connectMs: number | undefined;
  let pingMs: number | undefined;
  let dbRegion = "";
  let dbProvider = "";
  let hint = "";
  const uri = process.env.MONGODB_URI?.trim();
  if (uri) {
    if (!uri.startsWith("mongodb")) {
      database = "ভুল ❌";
      hint = "MONGODB_URI অবশ্যই mongodb+srv:// দিয়ে শুরু হতে হবে";
    } else if (uri.includes("<") || uri.includes(">")) {
      database = "ভুল ❌";
      hint = "লিংকে এখনও < > চিহ্ন আছে — <password> এর জায়গায় আসল পাসওয়ার্ড বসান, বন্ধনী ছাড়া";
    } else {
      try {
        const t0 = Date.now();
        const conn = await mongoose.createConnection(uri, { serverSelectionTimeoutMS: 8000 }).asPromise();
        connectMs = Date.now() - t0;
        const t1 = Date.now();
        await conn.db?.admin().ping();
        pingMs = Date.now() - t1;
        // MongoDB Atlas প্রতিটা সার্ভারে অঞ্চলের ট্যাগ রাখে (যেমন AP_SOUTH_1)
        const hello = (await conn.db?.admin().command({ hello: 1 }).catch(() => null)) as { tags?: { region?: string; provider?: string } } | null;
        dbRegion = hello?.tags?.region ?? "";
        dbProvider = hello?.tags?.provider ?? "";
        await conn.close();
        database = "যুক্ত হয়েছে ✅";
      } catch (e) {
        const msg = String((e as Error)?.message ?? e);
        database = "যুক্ত হতে পারছে না ❌";
        if (/auth|authentication/i.test(msg)) hint = "ইউজারনেম বা পাসওয়ার্ড ভুল — Atlas-এর Database Access-এ ইউজার khpoint-এর পাসওয়ার্ড নতুন করে বানিয়ে লিংকে বসান";
        else if (/whitelist|IP|ServerSelection|timed out|ETIMEOUT/i.test(msg)) hint = "Atlas-এর Network Access-এ 0.0.0.0/0 যোগ করা নেই বা চালু হয়নি";
        else if (/ENOTFOUND|querySrv|ENODATA/i.test(msg)) hint = "লিংকের ক্লাস্টারের ঠিকানা (…mongodb.net) ভুল — Atlas-এর Connect → Drivers থেকে আবার কপি করুন";
        else if (/URI|parse|Invalid scheme|malformed/i.test(msg)) hint = "লিংকের গঠন ভুল — পাসওয়ার্ডে @ : / ? # এর মতো চিহ্ন থাকলে শুধু অক্ষর-সংখ্যার পাসওয়ার্ড দিন";
        else hint = msg.replace(/mongodb(\+srv)?:\/\/[^\s]+/g, "[লিংক লুকানো]").slice(0, 300);
      }
    }
  }
  const speed =
    pingMs === undefined
      ? undefined
      : {
          "সার্ভার অঞ্চল (Vercel)": process.env.VERCEL_REGION || "লোকাল",
          "ডাটাবেসের অঞ্চল (MongoDB)": dbRegion ? `${dbProvider} ${dbRegion}` : "জানা যায়নি",
          "Vercel-এ যে অঞ্চল হওয়া উচিত": VERCEL_FOR[dbRegion] ?? "—",
          "ডাটাবেসে প্রথম সংযোগ (ms)": connectMs,
          "প্রতিটা প্রশ্নে সময় (ms)": pingMs,
          মন্তব্য: pingMs > 80 ? "ডাটাবেস অনেক দূরে — Vercel-এর অঞ্চল MongoDB-র অঞ্চলের কাছাকাছি করলে অ্যাডমিন অনেক দ্রুত হবে" : "ঠিক আছে ✅",
        };
  return NextResponse.json({ database, hint: hint || undefined, speed, env }, { headers: { "Cache-Control": "no-store" } });
}
