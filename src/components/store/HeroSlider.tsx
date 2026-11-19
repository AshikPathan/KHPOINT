"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BadgeCheck, ShieldCheck, Tag, Users } from "lucide-react";
import type { BannerT } from "@/lib/types";
import type { SiteSettings } from "@/lib/settings-types";
import { img } from "@/lib/format";
import { LogoMark } from "@/components/Logo";

const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

const TRUST_ICONS = [ShieldCheck, Tag, Users, BadgeCheck];

function Leaf({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 200 200" className={className} style={style} aria-hidden>
      <path d="M100 190C40 150 20 90 60 20c40 40 120 70 40 170Z" fill="currentColor" />
      <path d="M100 190C80 130 70 80 60 20" stroke="rgba(255,255,255,.35)" strokeWidth="3" fill="none" />
    </svg>
  );
}

export function HeroSlider({ banners, s }: { banners: BannerT[]; s: SiteSettings }) {
  const slides: BannerT[] =
    banners.length > 0
      ? banners
      : [{ _id: "default", type: "hero", order: 0, isActive: true, ...s.heroDefault, bgColor: "#EFE9DD" }];
  const [i, setI] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setI((v) => (v + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [slides.length]);

  const b = slides[i] ?? slides[0];
  const badge = s.heroBadge;
  const hasImage = Boolean(b.image?.url);

  return (
    <section className="container-x">
      <div
        className="relative overflow-hidden rounded-2xl md:rounded-3xl"
        style={{ backgroundColor: b.bgColor || "#EFE9DD" }}
      >
        {hasImage && (
          <picture>
            {/* মোবাইলে বড় ছবি ডাউনলোড না করতে খালি ছবি */}
            <source media="(max-width: 767px)" srcSet={BLANK} />
            <img
              src={img(b.image!.url, 1600)}
              alt={b.title || "ব্যানার"}
              className="absolute inset-0 hidden h-full w-full object-cover md:block"
              fetchPriority={i === 0 ? "high" : "auto"}
            />
          </picture>
        )}
        {hasImage && <div className="absolute inset-0 hidden bg-gradient-to-r from-[#F3EEE4] from-15% via-[#F3EEE4]/80 via-45% to-transparent to-75% md:block" />}

        {!hasImage && (
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 md:block">
            <Leaf className="absolute -right-6 top-6 h-72 w-72 rotate-[20deg] text-[#2F5D46]/80" />
            <Leaf className="absolute right-56 top-10 h-60 w-60 -rotate-[25deg] text-[#3E6F55]/70" />
            <Leaf className="absolute bottom-[-40px] right-20 h-52 w-52 rotate-[160deg] text-[#4C8B5F]/50" />
            <div className="absolute bottom-10 right-40 flex h-44 w-44 items-center justify-center rounded-full bg-white/80 shadow-xl">
              <LogoMark size={110} />
            </div>
          </div>
        )}

        <div className={`relative flex flex-col justify-center px-6 sm:px-10 md:min-h-[460px] md:px-14 md:py-10 ${hasImage ? "pt-8 pb-2" : "min-h-[340px] py-10"}`}>
          <div className="max-w-[520px]">
            {b.tag && <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-light">{b.tag}</p>}
            <h1 className="font-serif text-[34px] font-bold leading-[1.25] text-brand sm:text-5xl md:text-[56px]">{b.title}</h1>
            {b.subtitle && <p className="mt-4 max-w-md text-[15px] leading-relaxed text-gray-700 md:text-base">{b.subtitle}</p>}
            {b.buttonText && (
              <Link href={b.link || "/shop"} className="btn-primary mt-7 h-12 rounded-lg px-6 text-[15px]">
                {b.buttonText}
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            {s.heroTrust.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
                {s.heroTrust.filter(Boolean).map((t, k) => {
                  const I = TRUST_ICONS[k % TRUST_ICONS.length];
                  return (
                    <span key={k} className="flex items-center gap-2 text-xs font-medium text-gray-700">
                      <I className="h-5 w-5 text-brand" strokeWidth={1.6} />
                      {t}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {hasImage && (
          <picture>
            <source media="(min-width: 768px)" srcSet={BLANK} />
            <img src={img(b.mobileImage?.url || b.image!.url, 800)} alt="" className="relative block w-full md:hidden" fetchPriority={i === 0 ? "high" : "auto"} />
          </picture>
        )}

        {badge.enabled && (
          <div className="absolute right-4 top-0 hidden rounded-b-lg bg-brand px-4 pb-3 pt-4 text-center text-white sm:block md:right-8">
            <p className="text-xs font-semibold uppercase tracking-widest">{badge.line1}</p>
            <p className="font-serif text-2xl font-bold leading-tight">{badge.line2}</p>
            <div className="my-2 h-px bg-white/30" />
            <p className="font-serif text-3xl font-bold text-brand-lime">{badge.value}</p>
            <p className="text-xs font-semibold">{badge.line3}</p>
          </div>
        )}
      </div>

      {slides.length > 1 && (
        <div className="mt-3 flex justify-center gap-2">
          {slides.map((sl, k) => (
            <button
              key={sl._id}
              onClick={() => setI(k)}
              className={`h-2 rounded-full transition-all ${k === i ? "w-6 bg-brand" : "w-2 bg-gray-300"}`}
              aria-label={`ব্যানার ${k + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
