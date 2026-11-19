"use client";
import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Spinner, Toggle } from "./ui";

async function post(url: string, data: unknown) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "সমস্যা হয়েছে");
  return j;
}

export function PasswordInput(props: { value: string; onChange: (v: string) => void; placeholder?: string; autoComplete?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        className="input pr-10"
        type={show ? "text" : "password"}
        required
        value={props.value}
        placeholder={props.placeholder}
        autoComplete={props.autoComplete}
        onChange={(e) => props.onChange(e.target.value)}
      />
      <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" onClick={() => setShow(!show)} aria-label="পাসওয়ার্ড দেখুন">
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };
  return { busy, error, run };
}

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { busy, error, run } = useSubmit();
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          await post("/api/admin/auth/login", { email, password });
          window.location.href = "/admin";
        });
      }}
    >
      <div><label className="label">ইমেইল</label><input className="input" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <div>
        <div className="flex justify-between"><label className="label">পাসওয়ার্ড</label><Link href="/admin/forgot-password" className="text-xs font-medium text-brand">পাসওয়ার্ড ভুলে গেছেন?</Link></div>
        <PasswordInput value={password} onChange={setPassword} autoComplete="current-password" />
      </div>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button className="btn-primary h-11 w-full" disabled={busy}>{busy && <Spinner />} লগইন করুন</button>
    </form>
  );
}

export function SetupForm({ needsKey }: { needsKey: boolean }) {
  const [f, setF] = useState({ name: "", email: "", password: "", setupKey: "" });
  const [demo, setDemo] = useState(true);
  const { busy, error, run } = useSubmit();
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          await post("/api/admin/auth/setup", { ...f, demo });
          window.location.href = "/admin";
        });
      }}
    >
      <div><label className="label">আপনার নাম</label><input className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
      <div><label className="label">ইমেইল</label><input className="input" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
      <div><label className="label">পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)</label><PasswordInput value={f.password} onChange={(v) => setF({ ...f, password: v })} autoComplete="new-password" /></div>
      {needsKey && (
        <div>
          <label className="label">সেটআপ কী</label>
          <input className="input" required value={f.setupKey} onChange={(e) => setF({ ...f, setupKey: e.target.value })} />
          <p className="mt-1 text-xs text-gray-500">Vercel-এ SETUP_KEY হিসেবে যে মান দিয়েছেন সেটি লিখুন।</p>
        </div>
      )}
      <Toggle checked={demo} onChange={setDemo} label="নমুনা ক্যাটাগরি তৈরি করুন (পরে বদলানো যাবে)" />
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button className="btn-primary h-11 w-full" disabled={busy}>{busy && <Spinner />} অ্যাডমিন অ্যাকাউন্ট তৈরি করুন</button>
    </form>
  );
}

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const { busy, error, run } = useSubmit();
  if (done)
    return (
      <div className="space-y-4">
        <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">এই ইমেইলে কোনো অ্যাকাউন্ট থাকলে পাসওয়ার্ড রিসেটের লিংক পাঠানো হয়েছে। ইমেইল (স্প্যাম ফোল্ডারও) দেখুন।</p>
        <Link href="/admin/login" className="btn-outline w-full">লগইনে ফিরে যান</Link>
      </div>
    );
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          await post("/api/admin/auth/forgot", { email });
          setDone(true);
        });
      }}
    >
      <div><label className="label">অ্যাডমিন ইমেইল</label><input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button className="btn-primary h-11 w-full" disabled={busy}>{busy && <Spinner />} রিসেট লিংক পাঠান</button>
      <Link href="/admin/login" className="block text-center text-sm text-gray-600">লগইনে ফিরে যান</Link>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);
  const { busy, error, run } = useSubmit();
  if (done)
    return (
      <div className="space-y-4">
        <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">নতুন পাসওয়ার্ড সেট হয়েছে।</p>
        <Link href="/admin/login" className="btn-primary w-full">লগইন করুন</Link>
      </div>
    );
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          if (password !== confirm) throw new Error("দুটি পাসওয়ার্ড মিলছে না");
          await post("/api/admin/auth/reset", { token, password });
          setDone(true);
        });
      }}
    >
      <div><label className="label">নতুন পাসওয়ার্ড</label><PasswordInput value={password} onChange={setPassword} autoComplete="new-password" /></div>
      <div><label className="label">নতুন পাসওয়ার্ড আবার লিখুন</label><PasswordInput value={confirm} onChange={setConfirm} autoComplete="new-password" /></div>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button className="btn-primary h-11 w-full" disabled={busy || !token}>{busy && <Spinner />} পাসওয়ার্ড সেট করুন</button>
    </form>
  );
}
