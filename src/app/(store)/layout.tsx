import { TopBar } from "@/components/store/TopBar";
import { Header } from "@/components/store/Header";
import { Footer } from "@/components/store/Footer";
import { getSettings } from "@/lib/settings";
import { getCategories } from "@/lib/queries";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [s, categories] = await Promise.all([getSettings(), getCategories()]);
  return (
    <>
      <TopBar items={s.topBar} />
      <Header
        siteName={s.siteName}
        tagline={s.tagline}
        logoUrl={s.logo?.url}
        menu={s.menu}
        categories={categories.map((c) => ({ name: c.name, slug: c.slug, icon: c.icon }))}
      />
      <main className="min-h-[50vh]">{children}</main>
      <Footer s={s} />
    </>
  );
}
