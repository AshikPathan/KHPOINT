"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function SortSelect({ sorts }: { sorts: Record<string, string> }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  return (
    <select
      className="input w-auto py-2"
      value={params.get("sort") ?? "new"}
      onChange={(e) => {
        const p = new URLSearchParams(params.toString());
        p.set("sort", e.target.value);
        p.delete("page");
        router.push(`${pathname}?${p.toString()}`);
      }}
      aria-label="সাজান"
    >
      {Object.entries(sorts).map(([k, v]) => (
        <option key={k} value={k}>
          {v}
        </option>
      ))}
    </select>
  );
}
