"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { api } from "./api";
import { FormFields, type FieldDef } from "./FormFields";
import { Spinner } from "./ui";
import { useToast } from "@/components/Toast";

export type Section = { title: string; description?: string; fields: FieldDef[] };

/** সাইট সেটিংয়ের নির্দিষ্ট অংশ এডিট করার ফর্ম */
export function SettingsForm({ initial, sections, keys }: { initial: Record<string, unknown>; sections: Section[]; keys: string[] }) {
  const router = useRouter();
  const toast = useToast();
  const [value, setValue] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/api/admin/settings", "PATCH", Object.fromEntries(keys.map((k) => [k, value[k]])));
      toast("সংরক্ষণ হয়েছে");
      router.refresh();
    } catch (err) {
      toast((err as Error).message, true);
    }
    setBusy(false);
  }

  return (
    <form onSubmit={save} className="space-y-5">
      {sections.map((s) => (
        <section key={s.title} className="card p-5">
          <h2 className="font-semibold">{s.title}</h2>
          {s.description && <p className="mt-1 text-sm text-gray-500">{s.description}</p>}
          <div className="mt-4">
            <FormFields fields={s.fields} value={value} onChange={setValue} />
          </div>
        </section>
      ))}
      <div className="sticky bottom-0 -mx-1 flex justify-end bg-gradient-to-t from-gray-100 px-1 py-3">
        <button className="btn-primary h-11 px-6" disabled={busy}>
          {busy ? <Spinner /> : <Save className="h-4 w-4" />} সংরক্ষণ করুন
        </button>
      </div>
    </form>
  );
}
