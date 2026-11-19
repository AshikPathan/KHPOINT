import { Lock, RotateCcw, Truck } from "lucide-react";

const ICONS = [Truck, RotateCcw, Lock];

export function TopBar({ items }: { items: string[] }) {
  const list = items.filter(Boolean);
  if (list.length === 0) return null;
  return (
    <div className="bg-brand text-white">
      <div className="container-x no-scrollbar flex h-10 items-center justify-start gap-6 overflow-x-auto whitespace-nowrap text-[13px] font-medium sm:justify-center">
        {list.map((t, i) => {
          const I = ICONS[i % ICONS.length];
          return (
            <span key={i} className="flex items-center gap-2">
              {i > 0 && <span className="mr-4 hidden h-4 w-px bg-white/40 sm:block" />}
              <I className="h-4 w-4 text-brand-lime" />
              {t}
            </span>
          );
        })}
      </div>
    </div>
  );
}
