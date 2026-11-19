"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash } from "lucide-react";
import { api } from "./api";
import { FormFields, type FieldDef } from "./FormFields";
import { Empty, Modal, PageHeader, Spinner } from "./ui";
import { useToast } from "@/components/Toast";

type Item = { _id: string } & Record<string, unknown>;

export type Column<T> = { label: string; render: (item: T) => React.ReactNode; className?: string };

type Props<T extends Item> = {
  title: string;
  subtitle?: string;
  endpoint: string;
  items: T[];
  fields: FieldDef[];
  defaults: Record<string, unknown>;
  columns: Column<T>[];
  newLabel?: string;
  emptyText?: string;
  noun?: string;
  toForm?: (item: T) => Record<string, unknown>;
  toPayload?: (form: Record<string, unknown>) => Record<string, unknown>;
  canCreate?: boolean;
  hideHeader?: boolean;
  wide?: boolean;
};

/** তালিকা + তৈরি/এডিট/ডিলিট — এক জায়গায় */
export function EntityManager<T extends Item>(p: Props<T>) {
  const router = useRouter();
  const toast = useToast();
  const [editing, setEditing] = useState<{ id?: string; form: Record<string, unknown> } | null>(null);
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    try {
      const payload = p.toPayload ? p.toPayload(editing.form) : editing.form;
      if (editing.id) await api(`${p.endpoint}/${editing.id}`, "PATCH", payload);
      else await api(p.endpoint, "POST", payload);
      toast("সংরক্ষণ হয়েছে");
      setEditing(null);
      router.refresh();
    } catch (err) {
      toast((err as Error).message, true);
    }
    setBusy(false);
  }

  async function remove(item: T) {
    if (!confirm(`"${String(item.name ?? item.title ?? item.code ?? item.email ?? "এটি")}" ডিলিট করবেন? এটি আর ফেরত আনা যাবে না।`)) return;
    try {
      await api(`${p.endpoint}/${item._id}`, "DELETE");
      toast("ডিলিট হয়েছে");
      router.refresh();
    } catch (err) {
      toast((err as Error).message, true);
    }
  }

  const noun = p.noun ?? "";
  return (
    <div>
      {!p.hideHeader ? (
        <PageHeader title={p.title} subtitle={p.subtitle}>
          {p.canCreate !== false && (
            <button className="btn-primary" onClick={() => setEditing({ form: structuredClone(p.defaults) })}>
              <Plus className="h-4 w-4" /> {p.newLabel ?? "নতুন যোগ করুন"}
            </button>
          )}
        </PageHeader>
      ) : (
        p.canCreate !== false && (
          <div className="mb-4 flex justify-end">
            <button className="btn-primary" onClick={() => setEditing({ form: structuredClone(p.defaults) })}>
              <Plus className="h-4 w-4" /> {p.newLabel ?? "নতুন যোগ করুন"}
            </button>
          </div>
        )
      )}

      {p.items.length === 0 ? (
        <Empty text={p.emptyText ?? "এখনও কিছু যোগ করা হয়নি"} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-gray-50 text-left text-xs font-semibold uppercase text-gray-500">
              <tr>
                {p.columns.map((c) => (
                  <th key={c.label} className={`px-4 py-3 ${c.className ?? ""}`}>{c.label}</th>
                ))}
                <th className="px-4 py-3 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {p.items.map((item) => (
                <tr key={item._id} className="hover:bg-gray-50/60">
                  {p.columns.map((c) => (
                    <td key={c.label} className={`px-4 py-3 align-middle ${c.className ?? ""}`}>{c.render(item)}</td>
                  ))}
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button
                      className="rounded-lg p-2 text-gray-600 hover:bg-gray-100"
                      onClick={() => setEditing({ id: item._id, form: p.toForm ? p.toForm(item) : { ...p.defaults, ...structuredClone(item) } })}
                      aria-label="এডিট"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button className="rounded-lg p-2 text-red-600 hover:bg-red-50" onClick={() => remove(item)} aria-label="ডিলিট">
                      <Trash className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <Modal title={editing.id ? `${noun} এডিট করুন` : p.newLabel ?? "নতুন যোগ করুন"} onClose={() => setEditing(null)} wide={p.wide}>
          <form onSubmit={save} className="space-y-5">
            <FormFields fields={p.fields} value={editing.form} onChange={(form) => setEditing({ ...editing, form })} />
            <div className="flex justify-end gap-2 border-t pt-4">
              <button type="button" className="btn-outline" onClick={() => setEditing(null)}>বাতিল</button>
              <button className="btn-primary" disabled={busy}>{busy && <Spinner />} সংরক্ষণ করুন</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
