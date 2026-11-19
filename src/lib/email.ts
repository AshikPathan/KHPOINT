import "server-only";
import nodemailer from "nodemailer";

function transport() {
  const host = process.env.SMTP_HOST;
  if (!host) return null;
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT ?? 587) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

export const emailConfigured = () => Boolean(process.env.SMTP_HOST);

export async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  const t = transport();
  if (!t) {
    // ইমেইল সেটআপ না থাকলে ডেভেলপমেন্টে কনসোলে দেখানো হয়
    console.log(`\n[ইমেইল সেটআপ নেই] প্রাপক: ${to}\nবিষয়: ${subject}\n${html.replace(/<[^>]+>/g, " ")}\n`);
    return false;
  }
  await t.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to, subject, html });
  return true;
}

export function emailLayout(title: string, body: string) {
  return `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden">
  <div style="background:#0F3D2E;color:#fff;padding:16px 20px;font-weight:bold;font-size:18px">KH POINT</div>
  <div style="padding:20px;color:#1f2937;line-height:1.6"><h2 style="margin-top:0">${title}</h2>${body}</div></div>`;
}
