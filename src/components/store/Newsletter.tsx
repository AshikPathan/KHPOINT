"use client";
import { useState } from "react";
import { Mail, ShieldCheck } from "lucide-react";

export function Newsletter({ title, subtitle }: { title: string; subtitle: string }) {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <section className="container-x mt-6">
      <div className="relative overflow-hidden rounded-2xl bg-brand px-6 py-8 text-white md:px-12">
        <div className="flex flex-col items-center gap-6 md:flex-row md:gap-10">
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white text-brand md:h-24 md:w-24">
            <Mail className="h-10 w-10" strokeWidth={1.4} />
          </span>
          <div className="text-center md:max-w-xs md:text-left">
            <h2 className="font-serif text-2xl font-bold">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/80">{subtitle}</p>
          </div>
          <div className="w-full md:ml-auto md:max-w-md">
            <form
              className="flex rounded-full bg-white p-1"
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                setMsg(null);
                const r = await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
                const j = await r.json().catch(() => ({}));
                setBusy(false);
                if (r.ok) {
                  setEmail("");
                  setMsg({ ok: true, text: "ধন্যবাদ! আপনি সফলভাবে যুক্ত হয়েছেন।" });
                } else setMsg({ ok: false, text: j.error || "আবার চেষ্টা করুন" });
              }}
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="আপনার ইমেইল ঠিকানা লিখুন"
                className="min-w-0 flex-1 rounded-full bg-transparent px-3 text-sm text-gray-800 outline-none sm:px-4"
                aria-label="ইমেইল"
              />
              <button disabled={busy} className="shrink-0 rounded-full bg-brand-lime px-4 py-2.5 text-sm font-semibold text-brand hover:bg-white disabled:opacity-60 sm:px-6">
                সাবস্ক্রাইব
              </button>
            </form>
            <p className={`mt-2 flex items-center gap-1.5 text-xs ${msg ? (msg.ok ? "text-brand-lime" : "text-red-200") : "text-white/70"}`}>
              <ShieldCheck className="h-3.5 w-3.5" />
              {msg?.text ?? "আপনার তথ্য গোপন থাকবে। যেকোনো সময় বাদ দিতে পারবেন।"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
