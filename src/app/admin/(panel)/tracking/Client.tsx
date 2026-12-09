"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, Save, Send, CircleX } from "lucide-react";
import { api } from "@/components/admin/api";
import { Field, Spinner, Toggle } from "@/components/admin/ui";
import { useToast } from "@/components/Toast";
import type { SiteSettings } from "@/lib/settings-types";
import { bn } from "@/lib/format";

type T = SiteSettings["tracking"];

const pixelOk = (v: string) => /^\d{6,20}$/.test(v.trim());
const gtmOk = (v: string) => /^GTM-[A-Z0-9]{4,12}$/i.test(v.trim());

function Status({ on, text }: { on: boolean; text: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${on ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>
      {on ? <CircleCheck className="h-3.5 w-3.5" /> : <CircleX className="h-3.5 w-3.5" />}
      {text}
    </span>
  );
}

export function TrackingClient({ initial, hasToken, envToken }: { initial: T; hasToken: boolean; envToken: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [t, setT] = useState<T>(initial);
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ ok: boolean; text: string } | null>(null);
  const set = <K extends keyof T>(k: K, v: T[K]) => setT((x) => ({ ...x, [k]: v }));
  const tokenSet = hasToken || envToken;

  const pixelActive = t.metaPixelEnabled && pixelOk(t.metaPixelId);
  const capiActive = pixelActive && t.capiEnabled && (tokenSet || Boolean(token));
  const gtmActive = t.gtmEnabled && gtmOk(t.gtmId);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (t.metaPixelId && !pixelOk(t.metaPixelId)) return toast("Pixel ID শুধু সংখ্যা হবে (যেমন 1234567890)", true);
    if (t.gtmId && !gtmOk(t.gtmId)) return toast("GTM আইডি এমন হবে: GTM-XXXXXXX", true);
    setBusy("save");
    try {
      await api("/api/admin/settings", "PATCH", { tracking: { ...t, metaPixelId: t.metaPixelId.trim(), gtmId: t.gtmId.trim().toUpperCase(), testEventCode: t.testEventCode.trim() } });
      if (token.trim()) {
        await api("/api/admin/tracking", "PATCH", { token: token.trim() });
        setToken("");
      }
      toast("ট্র্যাকিং সেটিং সেভ হয়েছে");
      router.refresh();
    } catch (err) {
      toast((err as Error).message, true);
    }
    setBusy(null);
  }

  async function removeToken() {
    if (!confirm("Conversions API টোকেন মুছে ফেলবেন? সার্ভার থেকে ইভেন্ট পাঠানো বন্ধ হয়ে যাবে।")) return;
    setBusy("rm");
    try {
      await api("/api/admin/tracking", "PATCH", { token: null });
      toast("টোকেন মুছে ফেলা হয়েছে");
      router.refresh();
    } catch (err) {
      toast((err as Error).message, true);
    }
    setBusy(null);
  }

  async function sendTest() {
    setBusy("test");
    setTestResult(null);
    try {
      const r = await api<{ eventsReceived: number }>("/api/admin/tracking/test", "POST", { testEventCode: t.testEventCode.trim() || undefined });
      setTestResult({
        ok: r.eventsReceived > 0,
        text: r.eventsReceived > 0
          ? `Meta ${bn(r.eventsReceived)}টি পরীক্ষামূলক ইভেন্ট পেয়েছে ✅${t.testEventCode ? " — Events Manager-এর Test events ট্যাবে দেখুন।" : ""}`
          : "Meta উত্তর দিয়েছে, কিন্তু কোনো ইভেন্ট গ্রহণ করেনি।",
      });
    } catch (err) {
      setTestResult({ ok: false, text: (err as Error).message });
    }
    setBusy(null);
  }

  return (
    <form onSubmit={save} className="space-y-5">
      <div className="card flex flex-wrap gap-2 p-4">
        <Status on={pixelActive} text={pixelActive ? "Meta Pixel চালু" : "Meta Pixel বন্ধ"} />
        <Status on={capiActive} text={capiActive ? "Conversions API চালু" : "Conversions API বন্ধ"} />
        <Status on={gtmActive} text={gtmActive ? "GTM চালু" : "GTM বন্ধ"} />
      </div>

      <section className="card space-y-4 p-5">
        <div>
          <h2 className="font-semibold">১. Meta Pixel</h2>
          <p className="mt-1 text-sm text-gray-500">Events Manager → Data sources → আপনার Pixel → ওপরে নামের নিচে থাকা সংখ্যাটা (Pixel ID)।</p>
        </div>
        <Toggle checked={t.metaPixelEnabled} onChange={(v) => set("metaPixelEnabled", v)} label="Meta Pixel চালু" />
        <Field label="Pixel ID" hint="শুধু সংখ্যা, পুরো কোড না">
          <input className="input max-w-md" inputMode="numeric" placeholder="যেমন 1234567890123456" value={t.metaPixelId} onChange={(e) => set("metaPixelId", e.target.value.replace(/\s/g, ""))} />
        </Field>
      </section>

      <section className="card space-y-4 p-5">
        <div>
          <h2 className="font-semibold">২. Meta Conversions API (সার্ভার থেকে ট্র্যাকিং)</h2>
          <p className="mt-1 text-sm text-gray-500">
            Events Manager → আপনার Pixel → <b>Settings</b> → <b>Conversions API</b> অংশে <b>Generate access token</b> চাপুন, টোকেনটা কপি করে নিচে বসান। অ্যাড ব্লকার থাকলেও এতে অর্ডারের তথ্য Meta-তে পৌঁছায়।
          </p>
        </div>
        <Toggle checked={t.capiEnabled} onChange={(v) => set("capiEnabled", v)} label="Conversions API চালু" />
        <Field
          label="Access Token"
          hint={hasToken ? "টোকেন সেভ করা আছে ✅ — বদলাতে চাইলে নতুন টোকেন দিন, না হলে খালি রাখুন" : envToken ? "Vercel-এর META_CAPI_TOKEN থেকে টোকেন নেওয়া হচ্ছে ✅" : "টোকেন গোপনে সার্ভারে থাকবে, কোথাও দেখাবে না"}
        >
          <div className="flex max-w-2xl gap-2">
            <input className="input" type="password" autoComplete="off" placeholder={hasToken ? "••••••••  (সেভ করা আছে)" : "EAAG..."} value={token} onChange={(e) => setToken(e.target.value)} />
            {hasToken && (
              <button type="button" className="btn-outline shrink-0 text-red-600" disabled={busy !== null} onClick={removeToken}>
                {busy === "rm" && <Spinner />} মুছুন
              </button>
            )}
          </div>
        </Field>
        <Field label="Test Event Code (ঐচ্ছিক)" hint="শুধু পরীক্ষার সময় দিন (Events Manager → Test events থেকে)। পরীক্ষা শেষ হলে অবশ্যই মুছে সেভ করুন, নইলে আসল ইভেন্ট রিপোর্টে গুনবে না।">
          <input className="input max-w-xs" placeholder="যেমন TEST12345" value={t.testEventCode} onChange={(e) => set("testEventCode", e.target.value)} />
        </Field>
        <div className="rounded-lg bg-cream p-4">
          <p className="text-sm text-gray-700">সেভ করার পর এখানে চাপ দিয়ে দেখুন Meta ইভেন্ট পাচ্ছে কি না:</p>
          <button type="button" className="btn-outline mt-2" disabled={busy !== null} onClick={sendTest}>
            {busy === "test" ? <Spinner /> : <Send className="h-4 w-4" />} পরীক্ষামূলক ইভেন্ট পাঠান
          </button>
          {testResult && <p className={`mt-2 text-sm font-medium ${testResult.ok ? "text-emerald-700" : "text-red-600"}`}>{testResult.text}</p>}
        </div>
      </section>

      <section className="card space-y-4 p-5">
        <div>
          <h2 className="font-semibold">৩. Google Tag Manager</h2>
          <p className="mt-1 text-sm text-gray-500">tagmanager.google.com → আপনার Container → ওপরে থাকা আইডি (GTM-XXXXXXX)।</p>
        </div>
        <Toggle checked={t.gtmEnabled} onChange={(v) => set("gtmEnabled", v)} label="Google Tag Manager চালু" />
        <Field label="GTM Container ID" hint="শুধু আইডি, পুরো কোড না">
          <input className="input max-w-xs" placeholder="GTM-XXXXXXX" value={t.gtmId} onChange={(e) => set("gtmId", e.target.value.replace(/\s/g, "").toUpperCase())} />
        </Field>
      </section>

      <section className="card p-5 text-sm">
        <h2 className="mb-3 font-semibold">যে ইভেন্টগুলো নিজে থেকে পাঠানো হয়</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px]">
            <thead className="text-left text-xs text-gray-500"><tr><th className="py-2">Meta ইভেন্ট</th><th className="py-2">GTM ইভেন্ট</th><th className="py-2">কখন</th></tr></thead>
            <tbody className="divide-y">
              {[
                ["PageView", "page_view", "যেকোনো পেজ দেখলে"],
                ["ViewContent", "view_item", "পণ্যের পেজ দেখলে"],
                ["AddToCart", "add_to_cart", "কার্টে যোগ করলে"],
                ["InitiateCheckout", "begin_checkout", "চেকআউট পেজে গেলে"],
                ["Purchase", "purchase", "অর্ডার সফল হলে (দাম ও পণ্যসহ)"],
                ["Contact", "generate_lead", "পণ্যের পেজে হোয়াটসঅ্যাপ বা কল বাটনে চাপলে"],
              ].map(([m, g, w]) => (
                <tr key={m}><td className="py-2 font-mono text-xs">{m}</td><td className="py-2 font-mono text-xs">{g}</td><td className="py-2">{w}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-gray-500">Pixel আর Conversions API একই event_id পাঠায়, তাই Meta একটা ইভেন্ট দুবার গোনে না। গ্রাহকের ফোন নম্বর ও নাম Meta-র নিয়মে এনক্রিপ্ট (SHA-256) করে পাঠানো হয়। অ্যাডমিন প্যানেলে ট্র্যাকিং হয় না।</p>
      </section>

      <div className="sticky bottom-0 -mx-1 flex justify-end bg-gradient-to-t from-gray-100 px-1 py-3">
        <button className="btn-primary h-11 px-6" disabled={busy !== null}>
          {busy === "save" ? <Spinner /> : <Save className="h-4 w-4" />} সংরক্ষণ করুন
        </button>
      </div>
    </form>
  );
}
