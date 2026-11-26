import { Icon } from "@/lib/icons";

export function Features({ items }: { items: { icon: string; title: string; subtitle: string }[] }) {
  if (items.length === 0) return null;
  return (
    <section className="container-x my-6">
      <div className="grid grid-cols-2 gap-5 rounded-2xl bg-white p-5 shadow-card md:grid-cols-4 md:p-6">
        {items.map((f, i) => (
          <div key={i} className="flex flex-col items-center gap-2 text-center md:flex-row md:justify-center md:gap-3 md:text-left">
            <Icon name={f.icon} className="h-8 w-8 shrink-0 text-gray-800" />
            <div>
              <p className="text-sm font-semibold text-gray-900">{f.title}</p>
              <p className="text-xs text-gray-500">{f.subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
