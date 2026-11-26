"use client";
import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, X, ArrowUp, ArrowDown, Plus, Trash } from "lucide-react";
import { UPLOAD_RULES, uploadImage, type Uploaded } from "./api";
import { useToast } from "@/components/Toast";
import { ICONS } from "@/lib/icons";
import { img } from "@/lib/format";

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="label">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer select-none items-center gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-brand" : "bg-gray-300"}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
      <span className="text-sm text-gray-700">{label}</span>
    </label>
  );
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 sm:p-8">
      <div className={`w-full ${wide ? "max-w-3xl" : "max-w-xl"} rounded-2xl bg-white shadow-2xl`}>
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1 hover:bg-gray-100" aria-label="বন্ধ করুন">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return <LoaderCircle className={`${className} animate-spin`} />;
}

type ImgVal = { url?: string; publicId?: string } | null | undefined;

export function ImageUpload({ value, onChange, label = "ছবি", hint, aspect = "aspect-video" }: { value: ImgVal; onChange: (v: Uploaded | null) => void; label?: string; hint?: string; aspect?: string }) {
  const toast = useToast();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <Field label={label} hint={hint}>
      <div className={`relative w-full max-w-sm overflow-hidden rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 ${aspect}`}>
        {value?.url ? (
          <>
            <img src={img(value.url, 600)} alt="" className="h-full w-full object-contain" />
            <button type="button" onClick={() => onChange(null)} className="absolute right-2 top-2 rounded-full bg-white p-1.5 shadow hover:bg-red-50" aria-label="ছবি সরান">
              <X className="h-4 w-4 text-red-600" />
            </button>
          </>
        ) : (
          <button type="button" onClick={() => ref.current?.click()} className="flex h-full w-full flex-col items-center justify-center gap-2 text-sm text-gray-500 hover:text-brand">
            {busy ? <Spinner className="h-6 w-6" /> : <ImagePlus className="h-7 w-7" />}
            {busy ? "আপলোড হচ্ছে..." : "ছবি আপলোড করুন"}
          </button>
        )}
      </div>
      <p className="mt-1 text-[11px] text-gray-400">{UPLOAD_RULES.text}</p>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          setBusy(true);
          try {
            onChange(await uploadImage(f));
          } catch (err) {
            toast((err as Error).message, true);
          }
          setBusy(false);
        }}
      />
    </Field>
  );
}

export function MultiImageUpload({ value, onChange, max = 8 }: { value: { url: string; publicId?: string; alt?: string }[]; onChange: (v: { url: string; publicId?: string; alt?: string }[]) => void; max?: number }) {
  const toast = useToast();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const move = (i: number, d: number) => {
    const n = [...value];
    const j = i + d;
    if (j < 0 || j >= n.length) return;
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };
  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {value.map((im, i) => (
          <div key={im.url + i} className="group relative aspect-square overflow-hidden rounded-xl border bg-gray-50">
            <img src={img(im.url, 300)} alt="" className="h-full w-full object-cover" />
            {i === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-brand px-1.5 py-0.5 text-[10px] text-white">প্রধান</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/50 p-1">
              <span className="flex">
                <button type="button" onClick={() => move(i, -1)} className="p-1 text-white" aria-label="আগে"><ArrowUp className="h-3.5 w-3.5 -rotate-90" /></button>
                <button type="button" onClick={() => move(i, 1)} className="p-1 text-white" aria-label="পরে"><ArrowDown className="h-3.5 w-3.5 -rotate-90" /></button>
              </span>
              <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} className="p-1 text-white" aria-label="সরান"><Trash className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
        {value.length < max && (
          <button type="button" onClick={() => ref.current?.click()} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-gray-300 text-xs text-gray-500 hover:border-brand hover:text-brand">
            {busy ? <Spinner className="h-6 w-6" /> : <ImagePlus className="h-6 w-6" />}
            {busy ? "আপলোড হচ্ছে" : "ছবি যোগ করুন"}
          </button>
        )}
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={async (e) => {
          const files = Array.from(e.target.files ?? []).slice(0, max - value.length);
          e.target.value = "";
          if (!files.length) return;
          setBusy(true);
          const added: { url: string; publicId?: string }[] = [];
          for (const f of files) {
            try {
              added.push(await uploadImage(f));
            } catch (err) {
              toast((err as Error).message, true);
            }
          }
          onChange([...value, ...added]);
          setBusy(false);
        }}
      />
      <p className="mt-2 text-xs text-gray-500">প্রথম ছবিটি প্রধান ছবি হিসেবে দেখাবে। সর্বোচ্চ {max}টি ছবি। {UPLOAD_RULES.text}</p>
    </div>
  );
}

export function IconPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="grid max-h-48 grid-cols-6 gap-1.5 overflow-y-auto rounded-lg border p-2 sm:grid-cols-9">
      {Object.entries(ICONS).map(([k, { icon: I, label }]) => (
        <button
          key={k}
          type="button"
          title={label}
          onClick={() => onChange(k)}
          className={`flex aspect-square items-center justify-center rounded-lg ${value === k ? "bg-brand text-white" : "hover:bg-gray-100"}`}
        >
          <I className="h-5 w-5" />
        </button>
      ))}
    </div>
  );
}

export function StringList({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  return (
    <div className="space-y-2">
      {value.map((v, i) => (
        <div key={i} className="flex gap-2">
          <input className="input" value={v} placeholder={placeholder} onChange={(e) => onChange(value.map((x, k) => (k === i ? e.target.value : x)))} />
          <button type="button" className="btn-outline px-3" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="সরান">
            <Trash className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button type="button" className="btn-outline" onClick={() => onChange([...value, ""])}>
        <Plus className="h-4 w-4" /> যোগ করুন
      </button>
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return <div className="rounded-xl border border-dashed border-gray-300 bg-white py-12 text-center text-sm text-gray-500">{text}</div>;
}

export function StatusPill({ active }: { active: boolean }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${active ? "bg-emerald-100 text-emerald-700" : "bg-gray-200 text-gray-600"}`}>
      {active ? "চালু" : "বন্ধ"}
    </span>
  );
}
