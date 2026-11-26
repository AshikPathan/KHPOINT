import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { getBanners, getCategories, getFeaturedProducts, getTestimonials } from "@/lib/queries";
import { HeroSlider } from "@/components/store/HeroSlider";
import { CategoryCircles } from "@/components/store/CategoryCircles";
import { ProductCarousel } from "@/components/store/ProductCarousel";
import { PromoBanners } from "@/components/store/PromoBanners";
import { Testimonials } from "@/components/store/Testimonials";
import { Newsletter } from "@/components/store/Newsletter";
import { Features } from "@/components/store/Features";
import { siteUrl } from "@/lib/site";
import { img } from "@/lib/format";

export default async function HomePage() {
  const [s, hero, promo, categories, featured, testimonials] = await Promise.all([
    getSettings(),
    getBanners("hero"),
    getBanners("promo"),
    getCategories(),
    getFeaturedProducts(12),
    getTestimonials(),
  ]);

  const orgLd = {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: s.siteName,
    url: siteUrl(),
    logo: s.logo?.url ? img(s.logo.url, 400) : `${siteUrl()}/favicon.svg`,
    telephone: s.phone || undefined,
    sameAs: Object.values(s.social).filter((v) => v.startsWith("http")),
  };

  return (
    <div className="pb-2">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
      <HeroSlider banners={hero} s={s} />
      <CategoryCircles categories={categories} />

      {featured.length > 0 && (
        <section className="container-x mt-8">
          <div className="rounded-2xl bg-white p-4 shadow-card md:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-serif text-base font-bold text-gray-900 min-[360px]:text-lg sm:text-xl md:text-2xl">
                {s.sections.topPicksTitle}
                <Sparkles className="h-5 w-5 fill-amber-300 text-amber-400" />
              </h2>
              <Link href="/shop?sort=offer" className="flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold text-gray-800 hover:text-brand">
                সব <span className="max-[359px]:hidden">অফার </span>দেখুন <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <ProductCarousel products={featured} />
          </div>
        </section>
      )}

      <PromoBanners banners={promo} />
      <Testimonials items={testimonials} title={s.sections.testimonialsTitle} />
      {s.newsletter.enabled && <Newsletter title={s.newsletter.title} subtitle={s.newsletter.subtitle} />}
      <Features items={s.features} />
    </div>
  );
}
