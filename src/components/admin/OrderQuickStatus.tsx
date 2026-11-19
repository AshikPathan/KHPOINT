"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "./api";
import { useToast } from "@/components/Toast";
import { ORDER_STATUS } from "@/lib/format";

// তালিকা থেকেই সরাসরি অর্ডারের অবস্থা বদলানো
export function OrderQuickStatus({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const toast = useToast();
  const [value, setValue] = useState(status);
  const [busy, setBusy] = useState(false);
  const color = ORDER_STATUS[value]?.color ?? "bg-gray-100 text-gray-700";
  return (
    <select
      aria-label="অর্ডারের অবস্থা"
      disabled={busy}
      value={value}
      onChange={async (e) => {
        const next = e.target.value;
        setValue(next);
        setBusy(true);
        try {
          await api(`/api/admin/orders/${id}`, "PATCH", { status: next });
          toast(`অবস্থা: ${ORDER_STATUS[next]?.label}`);
          router.refresh();
        } catch (err) {
          setValue(status);
          toast((err as Error).message, true);
        }
        setBusy(false);
      }}
      className={`cursor-pointer rounded-full border-0 py-1 pl-3 pr-8 text-xs font-semibold outline-none ring-1 ring-black/5 disabled:opacity-60 ${color}`}
    >
      {Object.entries(ORDER_STATUS).map(([k, v]) => (
        <option key={k} value={k} className="bg-white text-gray-800">{v.label}</option>
      ))}
    </select>
  );
}
