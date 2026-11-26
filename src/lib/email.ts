import "server-only";
import nodemailer from "nodemailer";

// মান থেকে বাড়তি ফাঁকা, উদ্ধৃতি চিহ্ন আর "NAME=" অংশ সরানো
const clean = (v?: string) =>
  (v ?? "")
    .trim()
    .replace(/^[A-Z_]+=/, "")
    .replace(/^["']|["']$/g, "")
    .trim();

function smtpConfig() {
  const host = clean(process.env.SMTP_HOST);
  if (!host) return null;
  const user = clean(process.env.SMTP_USER);
  let pass = clean(process.env.SMTP_PASS);
  // Gmail App Password ৪ অক্ষর করে ফাঁকা দিয়ে দেখায় — ফাঁকাগুলো বাদ
  if (/gmail|google/i.test(host)) pass = pass.replace(/\s+/g, "");
  const isGmail = /gmail|google/i.test(host);
  const port = Number(clean(process.env.SMTP_PORT)) || (isGmail ? 465 : 587);
  // প্রেরক: SMTP_FROM ঠিক না থাকলে SMTP_USER
  const rawFrom = clean(process.env.SMTP_FROM).replace(/\s+/g, " ");
  const from = /@/.test(rawFrom) ? rawFrom : rawFrom ? `${rawFrom} <${user}>` : user;
  return { host, port, user, pass, from };
}

function transport() {
  const c = smtpConfig();
  if (!c) return null;
  return nodemailer.createTransport({
    host: c.host,
    port: c.port,
    secure: c.port === 465,
    auth: { user: c.user, pass: c.pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

export const emailConfigured = () => Boolean(clean(process.env.SMTP_HOST));

/** ইমেইল পাঠাতে না পারার কারণ বাংলায় */
export function explainEmailError(e: unknown): string {
  const msg = String((e as Error)?.message ?? e);
  if (/535|534|auth|credentials|Username and Password|Invalid login/i.test(msg))
    return "ইমেইল পাঠানো যায়নি — Gmail লগইন ব্যর্থ। Vercel-এ SMTP_USER-এ পুরো জিমেইল আর SMTP_PASS-এ ১৬ অক্ষরের App Password দিন (জিমেইলের সাধারণ পাসওয়ার্ড না), তারপর Redeploy করুন।";
  if (/timeout|ETIMEDOUT|ECONNREFUSED|ECONNRESET|ENOTFOUND|EAI_AGAIN/i.test(msg))
    return "ইমেইল সার্ভারে যুক্ত হওয়া যায়নি — Vercel-এ SMTP_HOST (Gmail: smtp.gmail.com) আর SMTP_PORT (465) ঠিক করুন।";
  if (/sender|from|553|550|501/i.test(msg)) return "ইমেইল পাঠানো যায়নি — SMTP_FROM-এ শুধু আপনার জিমেইলটা দিন (যেমন KH POINT <আপনার@gmail.com>)।";
  return `ইমেইল পাঠানো যায়নি: ${msg.slice(0, 160)}`;
}

export class EmailError extends Error {}

export async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  const t = transport();
  if (!t) {
    // ইমেইল সেটআপ না থাকলে ডেভেলপমেন্টে কনসোলে দেখানো হয়
    console.log(`\n[ইমেইল সেটআপ নেই] প্রাপক: ${to}\nবিষয়: ${subject}\n${html.replace(/<[^>]+>/g, " ")}\n`);
    return false;
  }
  try {
    await t.sendMail({ from: smtpConfig()!.from, to, subject, html });
    return true;
  } catch (e) {
    console.error("ইমেইল পাঠানো যায়নি:", e);
    throw new EmailError(explainEmailError(e));
  }
}

export function emailLayout(title: string, body: string) {
  return `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden">
  <div style="background:#0F3D2E;color:#fff;padding:16px 20px;font-weight:bold;font-size:18px">KH POINT</div>
  <div style="padding:20px;color:#1f2937;line-height:1.6"><h2 style="margin-top:0">${title}</h2>${body}</div></div>`;
}

/** SMTP সংযোগ পরীক্ষা (health পেজের জন্য) — কোনো ইমেইল পাঠায় না */
export async function emailCheck(): Promise<{ ok: boolean; message: string }> {
  const t = transport();
  if (!t) return { ok: false, message: "ইমেইল সেটআপ নেই — পাসওয়ার্ড রিসেট ও ইমেইল পরিবর্তনের কোড যাবে না" };
  try {
    await Promise.race([t.verify(), new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 8000))]);
    return { ok: true, message: "আছে, লগইন সফল ✅" };
  } catch (e) {
    return { ok: false, message: `সমস্যা ❌ — ${explainEmailError(e)}` };
  }
}
