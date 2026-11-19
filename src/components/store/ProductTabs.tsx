"use client";
import { useState } from "react";
import { CircleCheck } from "lucide-react";

type Props = { description?: string; benefits: string[]; specs: { label: string; value: string }[] };

export function ProductTabs({ description, benefits, specs }: Props) {
  const tabs = [
    description && { id: "desc", label: "পণ্যের বিবরণ" },
    benefits.length > 0 && { id: "benefits", label: "উপকারিতা" },
    specs.length > 0 && { id: "specs", label: "স্পেসিফিকেশন" },
  ].filter(Boolean) as { id: string; label: string }[];
  const [active, setActive] = useState(tabs[0]?.id);
  if (tabs.length === 0) return null;

  return (
    <section className="mt-6 overflow-hidden rounded-2xl bg-white shadow-card">
      <div className="no-scrollbar flex overflow-x-auto border-b">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActive(t.id)}
            className={`relative whitespace-nowrap px-5 py-4 text-sm font-semibold md:px-8 md:text-base ${
              active === t.id ? "text-brand after:absolute after:inset-x-4 after:bottom-0 after:h-0.5 after:bg-brand" : "text-gray-500 hover:text-gray-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="p-5 md:p-8">
        {active === "desc" && <div className="whitespace-pre-line leading-relaxed text-gray-700">{description}</div>}
        {active === "benefits" && (
          <ul className="grid gap-3 md:grid-cols-2">
            {benefits.map((b, i) => (
              <li key={i} className="flex items-start gap-3 rounded-xl bg-brand-soft/60 p-4 text-gray-800">
                <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                <span className="leading-relaxed">{b}</span>
              </li>
            ))}
          </ul>
        )}
        {active === "specs" && (
          <table className="w-full overflow-hidden rounded-xl text-sm">
            <tbody>
              {specs.map((s, i) => (
                <tr key={i} className={i % 2 === 0 ? "bg-cream" : "bg-white"}>
                  <th className="w-2/5 px-4 py-3 text-left font-semibold text-gray-700 md:w-1/3">{s.label}</th>
                  <td className="px-4 py-3 text-gray-700">{s.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
