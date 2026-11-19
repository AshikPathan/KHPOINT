import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { getSettings } from "@/lib/settings";
import { DEFAULT_SETTINGS } from "@/lib/settings-types";
import { img } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import { ToastProvider } from "@/components/Toast";

// অ্যাডমিন থেকে করা পরিবর্তন সাথে সাথে সাইটে দেখানোর জন্য
export const dynamic = "force-dynamic";

async function safeSettings() {
  try {
    return await getSettings();
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const s = await safeSettings();
  const og = s.seo.ogImage?.url ? [img(s.seo.ogImage.url, 1200)] : undefined;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: s.seo.title || s.siteName, template: `%s | ${s.siteName}` },
    description: s.seo.description,
    keywords: s.seo.keywords,
    openGraph: { type: "website", siteName: s.siteName, title: s.seo.title, description: s.seo.description, images: og, locale: "bn_BD" },
    twitter: { card: "summary_large_image", title: s.seo.title, description: s.seo.description, images: og },
    icons: s.favicon?.url ? { icon: img(s.favicon.url, 64) } : { icon: "/favicon.svg" },
    verification: s.seo.googleVerification ? { google: s.seo.googleVerification } : undefined,
  };
}

export const viewport: Viewport = { themeColor: "#133A2C", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await safeSettings();
  const ga = s.seo.gaId?.trim();
  const pixel = s.seo.fbPixelId?.trim();
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@600;700&display=swap"
        />
      </head>
      <body>
        <ToastProvider>{children}</ToastProvider>
        {ga && /^[A-Z0-9-]+$/i.test(ga) && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');`}
            </Script>
          </>
        )}
        {pixel && /^\d+$/.test(pixel) && (
          <Script id="fb-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}
          </Script>
        )}
      </body>
    </html>
  );
}
