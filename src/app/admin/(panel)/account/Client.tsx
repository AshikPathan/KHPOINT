"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Mail, UserRound } from "lucide-react";
import { api } from "@/components/admin/api";
import { Field, ImageUpload, Spinner } from "@/components/admin/ui";
import { PasswordInput } from "@/components/admin/AuthForms";
import { useToast } from "@/components/Toast";

type Props = { name: string; email: string; avatar?: { url?: string; publicId?: string } };

function useRun() {
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    try {
      await fn();
    } catch (e) {
      toast((e as Error).message, true);
    }
    setBusy(null);
  };
  return { busy, run, toast };
}

export function AccountClient(p: Props) {
  const router = useRouter();
  const { busy, run, toast } = useRun();
  const [name, setName] = useState(p.name);
  const [avatar, setAvatar] = useState(p.avatar ?? null);
  const [pw, setPw] = useState({ current: "", password: "", confirm: "" });
  const [em, setEm] = useState({ email: "", password: "" });
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <section className="card p-5">
        <h2 className="mb-4 flex items-center gap-2 font-semibold"><UserRound className="h-5 w-5" /> প্রোফাইল</h2>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            run("profile", async () => {
              await api("/api/admin/account/profile", "PATCH", { name, avatar });
              toast("প্রোফাইল আপডেট হয়েছে");
              router.refresh();
            });
          }}
        >
          <ImageUpload label="প্রোফাইল ছবি" value={avatar} onChange={setAvatar} aspect="aspect-square max-w-[140px]" />
          <Field label="নাম"><input className="input" required value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <button className="btn-primary" disabled={busy !== null}>{busy === "profile" && <Spinner />} সংরক্ষণ করুন</button>
        </form>
      </section>

      <section className="card p-5">
        <h2 className="mb-1 flex items-center gap-2 font-semibold"><KeyRound className="h-5 w-5" /> পাসওয়ার্ড পরিবর্তন</h2>
        <p className="mb-4 text-xs text-gray-500">পাসওয়ার্ড বদলালে অন্য সব ডিভাইস থেকে লগআউট হয়ে যাবে।</p>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            run("pw", async () => {
              if (pw.password !== pw.confirm) throw new Error("নতুন পাসওয়ার্ড দুটি মিলছে না");
              await api("/api/admin/account/password", "POST", { current: pw.current, password: pw.password });
              setPw({ current: "", password: "", confirm: "" });
              toast("পাসওয়ার্ড পরিবর্তন হয়েছে");
            });
          }}
        >
          <Field label="বর্তমান পাসওয়ার্ড"><PasswordInput value={pw.current} onChange={(v) => setPw({ ...pw, current: v })} autoComplete="current-password" /></Field>
          <Field label="নতুন পাসওয়ার্ড" hint="কমপক্ষে ৮ অক্ষর"><PasswordInput value={pw.password} onChange={(v) => setPw({ ...pw, password: v })} autoComplete="new-password" /></Field>
          <Field label="নতুন পাসওয়ার্ড আবার লিখুন"><PasswordInput value={pw.confirm} onChange={(v) => setPw({ ...pw, confirm: v })} autoComplete="new-password" /></Field>
          <button className="btn-primary" disabled={busy !== null}>{busy === "pw" && <Spinner />} পাসওয়ার্ড পরিবর্তন করুন</button>
        </form>
      </section>

      <section className="card p-5 xl:col-span-2">
        <h2 className="mb-1 flex items-center gap-2 font-semibold"><Mail className="h-5 w-5" /> ইমেইল পরিবর্তন</h2>
        <p className="mb-4 text-sm text-gray-500">বর্তমান ইমেইল: <b className="text-gray-800">{p.email}</b></p>
        {!otpSent ? (
          <form
            className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end"
            onSubmit={(e) => {
              e.preventDefault();
              run("email", async () => {
                await api("/api/admin/account/email", "POST", em);
                setOtpSent(true);
                toast("নতুন ইমেইলে ৬ অঙ্কের কোড পাঠানো হয়েছে");
              });
            }}
          >
            <Field label="নতুন ইমেইল"><input className="input" type="email" required value={em.email} onChange={(e) => setEm({ ...em, email: e.target.value })} /></Field>
            <Field label="বর্তমান পাসওয়ার্ড"><PasswordInput value={em.password} onChange={(v) => setEm({ ...em, password: v })} autoComplete="current-password" /></Field>
            <button className="btn-primary h-[42px]" disabled={busy !== null}>{busy === "email" && <Spinner />} যাচাই কোড পাঠান</button>
          </form>
        ) : (
          <form
            className="grid gap-4 md:grid-cols-[1fr_auto_auto] md:items-end"
            onSubmit={(e) => {
              e.preventDefault();
              run("otp", async () => {
                await api("/api/admin/account/email", "PUT", { otp });
                toast("ইমেইল পরিবর্তন হয়েছে");
                setOtpSent(false);
                setOtp("");
                setEm({ email: "", password: "" });
                router.refresh();
              });
            }}
          >
            <Field label={`${em.email}-এ পাঠানো ৬ অঙ্কের কোড`} hint="কোডটি ১৫ মিনিট কাজ করবে। স্প্যাম ফোল্ডারও দেখুন।">
              <input className="input tracking-[0.4em]" inputMode="numeric" maxLength={6} required value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
            </Field>
            <button type="button" className="btn-outline h-[42px]" onClick={() => setOtpSent(false)}>বাতিল</button>
            <button className="btn-primary h-[42px]" disabled={busy !== null}>{busy === "otp" && <Spinner />} নিশ্চিত করুন</button>
          </form>
        )}
      </section>
    </div>
  );
}
