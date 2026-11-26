import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/Logo";
import { SocialIcon, SOCIAL_LABELS } from "@/components/SocialIcons";
import type { SiteSettings } from "@/lib/settings-types";

const COLUMNS = [
  {
    title: "শপ",
    links: [
      { label: "সব ক্যাটাগরি", href: "/categories" },
      { label: "নতুন পণ্য", href: "/shop?sort=new" },
      { label: "সেরা বিক্রি", href: "/shop?sort=popular" },
      { label: "অফার", href: "/shop?sort=offer" },
    ],
  },
  {
    title: "গ্রাহক সেবা",
    links: [
      { label: "অর্ডার ট্র্যাক", href: "/track-order" },
      { label: "রিটার্ন ও রিফান্ড", href: "/page/return-policy" },
      { label: "ডেলিভারি তথ্য", href: "/page/shipping-info" },
      { label: "সাধারণ প্রশ্নোত্তর", href: "/page/faq" },
      { label: "যোগাযোগ", href: "/page/contact" },
    ],
  },
  {
    title: "কোম্পানি",
    links: [
      { label: "আমাদের সম্পর্কে", href: "/page/about" },
      { label: "গোপনীয়তা নীতি", href: "/page/privacy-policy" },
      { label: "শর্তাবলি", href: "/page/terms" },
    ],
  },
];

export function Footer({ s }: { s: SiteSettings }) {
  const socials = Object.entries(s.social).filter(([, v]) => v);
  const pay = [
    s.payment.bkash.enabled && "বিকাশ",
    s.payment.nagad.enabled && "নগদ",
    s.payment.cod && "ক্যাশ অন ডেলিভারি",
  ].filter(Boolean) as string[];
  return (
    <footer className="bg-brand text-white">
      <div className="container-x grid grid-cols-2 gap-8 py-12 md:grid-cols-[1.3fr_1fr_1fr_1fr_1.2fr] md:gap-0 md:divide-x md:divide-white/10">
        <div className="col-span-2 md:col-span-1 md:pr-8">
          {/* আলাদা ফুটার লোগো থাকলে সেটা যেমন আছে, না থাকলে মূল লোগো সাদা করে */}
          {s.footerLogo?.url ? (
            <Logo logoUrl={s.footerLogo.url} name={s.siteName} light whiten={false} size="lg" />
          ) : (
            <Logo logoUrl={s.logo?.url} name={s.siteName} tagline={s.tagline} light size="lg" />
          )}
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/75">{s.footerText}</p>
          {socials.length > 0 && (
            <div className="mt-5 flex gap-2.5">
              {socials.map(([k, v]) => (
                <a
                  key={k}
                  href={k === "whatsapp" && !v.startsWith("http") ? `https://wa.me/${v.replace(/\D/g, "")}` : v}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={SOCIAL_LABELS[k]}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 hover:bg-white hover:text-brand"
                >
                  <SocialIcon name={k} />
                </a>
              ))}
            </div>
          )}
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title} className="md:px-8">
            <h3 className="mb-4 font-semibold">{c.title}</h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="col-span-2 md:col-span-1 md:pl-8">
          <h3 className="mb-4 font-semibold">যোগাযোগ</h3>
          <ul className="space-y-2.5 text-sm text-white/75">
            {s.phone && (
              <li className="flex items-start gap-2">
                <Phone className="mt-0.5 h-4 w-4 shrink-0" />
                <a href={`tel:${s.phone}`} className="hover:text-white">{s.phone}</a>
              </li>
            )}
            {s.email && (
              <li className="flex items-start gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0" />
                <a href={`mailto:${s.email}`} className="break-all hover:text-white">{s.email}</a>
              </li>
            )}
            {s.address && (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                {s.address}
              </li>
            )}
          </ul>
          {pay.length > 0 && (
            <>
              <p className="mb-2 mt-5 text-sm font-semibold">পেমেন্ট মাধ্যম</p>
              <div className="flex flex-wrap gap-2">
                {pay.map((p) => (
                  <span key={p} className="rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-brand">
                    {p}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs text-white/70 sm:flex-row">
          <a href="https://adstargethive.com/" target="_blank" rel="noopener" className="hover:text-white hover:underline">
            Copyright © 2026 - Ads Target Hive Agency
          </a>
          <div className="flex gap-6">
            <Link href="/page/privacy-policy" className="hover:text-white">গোপনীয়তা নীতি</Link>
            <Link href="/page/terms" className="hover:text-white">শর্তাবলি</Link>
            <Link href="/page/return-policy" className="hover:text-white">রিটার্ন নীতি</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
