import { img } from "@/lib/format";

/** KH POINT লোগো — অ্যাডমিন থেকে লোগো আপলোড করলে সেটি দেখাবে */
export function Logo({
  logoUrl,
  name = "KH POINT",
  tagline,
  light = false,
  whiten,
  size = "md",
}: {
  logoUrl?: string;
  name?: string;
  tagline?: string;
  /** গাঢ় ব্যাকগ্রাউন্ডের জন্য (ফুটার, অ্যাডমিনের মেনু) */
  light?: boolean;
  /** আপলোড করা লোগো সাদা করে দেখানো — না দিলে light হলে নিজে থেকে সাদা */
  whiten?: boolean;
  size?: "md" | "lg";
}) {
  if (logoUrl) {
    const white = whiten ?? light;
    const box = size === "lg" ? "h-14 max-w-[230px]" : "h-11 max-w-[180px]";
    // গাঢ় সবুজের ওপর রঙিন লোগো হারিয়ে যায়, তাই সাদা করা হয় (মূল ছবি বদলায় না)
    return <img src={img(logoUrl, 500)} alt={name} className={`${box} w-auto object-contain ${white ? "brightness-0 invert" : ""}`} />;
  }
  const color = light ? "#FFFFFF" : "#133A2C";
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark color={color} accent={light ? "#DDE8C9" : "#4C8B5F"} />
      <span className="leading-none">
        <span className="block font-serif text-[22px] font-bold tracking-wide" style={{ color }}>
          {name}
        </span>
        {tagline && (
          <span className={`mt-1 block text-[11px] tracking-wide ${light ? "text-white/70" : "text-gray-500"}`}>{tagline}</span>
        )}
      </span>
    </span>
  );
}

export function LogoMark({ color = "#133A2C", accent = "#4C8B5F", size = 40 }: { color?: string; accent?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden>
      <path d="M17 15v-2.5a7 7 0 0 1 14 0V15" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M9.5 15h29l-2.2 25.2A3 3 0 0 1 33.3 43H14.7a3 3 0 0 1-3-2.8L9.5 15Z" stroke={color} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M24 37c0-6 2.5-10.5 8-12.5-.4 6.6-3.4 10.6-8 12.5Z" fill={accent} />
      <path d="M24 37c0-4.5-2-8-6.5-9.5.3 5 2.6 8.1 6.5 9.5Z" fill={accent} opacity=".75" />
      <path d="M24 37V30" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
