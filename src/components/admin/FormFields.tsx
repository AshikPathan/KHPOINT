"use client";
import { Plus, Trash } from "lucide-react";
import { Field, IconPicker, ImageUpload, StringList, Toggle } from "./ui";
import { getPath, setPath } from "./paths";

export type FieldDef = {
  key: string;
  label: string;
  type?: "text" | "textarea" | "number" | "toggle" | "image" | "select" | "color" | "date" | "icon" | "password" | "email" | "checkboxes" | "list" | "objects";
  options?: { value: string; label: string }[];
  hint?: string;
  required?: boolean;
  full?: boolean;
  rows?: number;
  placeholder?: string;
  aspect?: string;
  sub?: FieldDef[];
  newItem?: Record<string, unknown>;
};

export function FormFields<T extends object>({ fields, value, onChange }: { fields: FieldDef[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => (
        <FieldInput key={f.key} f={f} value={getPath(value, f.key)} onChange={(v) => onChange(setPath(value, f.key, v))} />
      ))}
    </div>
  );
}

function FieldInput({ f, value, onChange }: { f: FieldDef; value: unknown; onChange: (v: unknown) => void }) {
  const t = f.type ?? "text";
  const full = f.full || ["textarea", "image", "icon", "checkboxes", "list", "objects"].includes(t);
  const cls = full ? "sm:col-span-2" : "";

  if (t === "toggle")
    return (
      <div className={`flex items-center ${cls}`}>
        <Toggle checked={Boolean(value)} onChange={onChange} label={f.label} />
      </div>
    );
  if (t === "image")
    return (
      <div className={cls}>
        <ImageUpload label={f.label} hint={f.hint} value={value as { url?: string }} onChange={onChange} aspect={f.aspect} />
      </div>
    );

  let input: React.ReactNode;
  if (t === "textarea")
    input = <textarea className="input" rows={f.rows ?? 4} required={f.required} placeholder={f.placeholder} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
  else if (t === "select")
    input = (
      <select className="input" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)}>
        {f.options?.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    );
  else if (t === "color")
    input = (
      <div className="flex gap-2">
        <input type="color" className="h-10 w-14 cursor-pointer rounded-lg border" value={(value as string) || "#ffffff"} onChange={(e) => onChange(e.target.value)} />
        <input className="input" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />
      </div>
    );
  else if (t === "icon") input = <IconPicker value={(value as string) ?? ""} onChange={onChange} />;
  else if (t === "checkboxes") {
    const arr = (value as string[]) ?? [];
    input = (
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {f.options?.map((o) => (
          <label key={o.value} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 accent-brand"
              checked={arr.includes(o.value)}
              onChange={(e) => onChange(e.target.checked ? [...arr, o.value] : arr.filter((x) => x !== o.value))}
            />
            {o.label}
          </label>
        ))}
      </div>
    );
  } else if (t === "list") input = <StringList value={(value as string[]) ?? []} onChange={onChange} placeholder={f.placeholder} />;
  else if (t === "objects") {
    const arr = (value as Record<string, unknown>[]) ?? [];
    input = (
      <div className="space-y-3">
        {arr.map((item, i) => (
          <div key={i} className="relative rounded-xl border bg-gray-50 p-4 pr-12">
            <FormFields fields={f.sub ?? []} value={item} onChange={(v) => onChange(arr.map((x, k) => (k === i ? v : x)))} />
            <button type="button" className="absolute right-3 top-3 rounded-lg p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600" onClick={() => onChange(arr.filter((_, k) => k !== i))} aria-label="সরান">
              <Trash className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button type="button" className="btn-outline" onClick={() => onChange([...arr, { ...(f.newItem ?? {}) }])}>
          <Plus className="h-4 w-4" /> যোগ করুন
        </button>
      </div>
    );
  } else
    input = (
      <input
        className="input"
        type={t === "number" ? "number" : t === "date" ? "date" : t === "password" ? "password" : t === "email" ? "email" : "text"}
        required={f.required}
        placeholder={f.placeholder}
        value={value === undefined || value === null ? "" : String(value)}
        onChange={(e) => onChange(t === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
        min={t === "number" ? 0 : undefined}
        autoComplete={t === "password" ? "new-password" : undefined}
      />
    );

  return (
    <Field label={f.label + (f.required ? " *" : "")} hint={f.hint} className={cls}>
      {input}
    </Field>
  );
}
