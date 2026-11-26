export type ImageRef = { url?: string; publicId?: string };

export type SiteSettings = {
  siteName: string;
  tagline: string;
  description: string;
  logo: ImageRef;
  footerLogo: ImageRef;
  favicon: ImageRef;
  phone: string;
  email: string;
  address: string;
  social: { facebook: string; instagram: string; youtube: string; tiktok: string; whatsapp: string };
  topBar: string[];
  menu: { label: string; href: string }[];
  heroBadge: { enabled: boolean; line1: string; line2: string; value: string; line3: string };
  heroDefault: { title: string; subtitle: string; buttonText: string; link: string };
  heroTrust: string[];
  sections: { topPicksTitle: string; testimonialsTitle: string };
  newsletter: { enabled: boolean; title: string; subtitle: string };
  features: { icon: string; title: string; subtitle: string }[];
  footerText: string;
  delivery: { insideDhaka: number; outsideDhaka: number; freeShippingMin: number; insideLabel: string; outsideLabel: string };
  payment: {
    cod: boolean;
    bkash: { enabled: boolean; number: string; type: string };
    nagad: { enabled: boolean; number: string; type: string };
  };
  seo: {
    title: string;
    description: string;
    keywords: string;
    ogImage: ImageRef;
    googleVerification: string;
    gaId: string;
    fbPixelId: string;
  };
  courier: { steadfastEnabled: boolean };
  lowStockLimit: number;
  /** ট্র্যাকিং — এখানে শুধু প্রকাশ্য আইডি; Conversions API টোকেন আলাদা গোপনে রাখা হয় */
  tracking: {
    metaPixelEnabled: boolean;
    metaPixelId: string;
    capiEnabled: boolean;
    testEventCode: string;
    gtmEnabled: boolean;
    gtmId: string;
  };
};

export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: "KH POINT",
  tagline: "বিশ্বস্ত অনলাইন শপ",
  description: "প্রতিটি ক্যাটাগরির মানসম্মত পণ্য, আপনার প্রতিদিনের প্রয়োজনে। KH POINT — বিশ্বস্ত অনলাইন শপ।",
  logo: {},
  footerLogo: {},
  favicon: {},
  phone: "",
  email: "",
  address: "",
  social: { facebook: "", instagram: "", youtube: "", tiktok: "", whatsapp: "" },
  topBar: ["৳২,০০০ টাকার বেশি অর্ডারে ফ্রি ডেলিভারি", "৭ দিনের সহজ রিটার্ন", "নিরাপদ পেমেন্ট"],
  menu: [
    { label: "হোম", href: "/" },
    { label: "শপ", href: "/shop" },
    { label: "অফার", href: "/shop?sort=offer" },
    { label: "নতুন পণ্য", href: "/shop?sort=new" },
    { label: "সেরা বিক্রি", href: "/shop?sort=popular" },
    { label: "অর্ডার ট্র্যাক", href: "/track-order" },
  ],
  heroBadge: { enabled: true, line1: "বিশেষ", line2: "অফার", value: "৪০%", line3: "পর্যন্ত ছাড়" },
  heroDefault: {
    title: "প্রতিদিনকে করুন আরও সুন্দর",
    subtitle: "প্রতিটি ক্যাটাগরির মানসম্মত পণ্য — আপনার জীবনযাপনের জন্যই বাছাই করা।",
    buttonText: "এখনই কিনুন",
    link: "/shop",
  },
  heroTrust: ["প্রিমিয়াম মান", "সেরা দাম", "হাজারো গ্রাহকের আস্থা"],
  sections: { topPicksTitle: "আপনার জন্য বাছাই করা", testimonialsTitle: "হাজারো গ্রাহকের ভালোবাসা" },
  newsletter: {
    enabled: true,
    title: "আপডেট পেতে থাকুন",
    subtitle: "নতুন পণ্য, বিশেষ অফার আর ছাড়ের খবর সবার আগে পেতে ইমেইল দিন।",
  },
  features: [
    { icon: "Truck", title: "ফ্রি ডেলিভারি", subtitle: "৳২,০০০ টাকার বেশি অর্ডারে" },
    { icon: "RotateCcw", title: "সহজ রিটার্ন", subtitle: "৭ দিনের রিটার্ন সুবিধা" },
    { icon: "Lock", title: "নিরাপদ পেমেন্ট", subtitle: "১০০% নিরাপদ চেকআউট" },
    { icon: "Headset", title: "২৪/৭ সাপোর্ট", subtitle: "আমরা সবসময় পাশে আছি" },
  ],
  footerText: "প্রতিটি ক্যাটাগরির মানসম্মত পণ্যের এক জায়গা। KH POINT — বিশ্বস্ত অনলাইন শপ।",
  delivery: {
    insideDhaka: 60,
    outsideDhaka: 120,
    freeShippingMin: 2000,
    insideLabel: "ঢাকার ভেতরে",
    outsideLabel: "ঢাকার বাইরে",
  },
  payment: {
    cod: true,
    bkash: { enabled: false, number: "", type: "পার্সোনাল" },
    nagad: { enabled: false, number: "", type: "পার্সোনাল" },
  },
  seo: {
    title: "KH POINT — বিশ্বস্ত অনলাইন শপ",
    description: "KH POINT থেকে অনলাইনে কিনুন মানসম্মত পণ্য সেরা দামে। সারা বাংলাদেশে হোম ডেলিভারি।",
    keywords: "অনলাইন শপ, বাংলাদেশ, ই-কমার্স, KH POINT",
    ogImage: {},
    googleVerification: "",
    gaId: "",
    fbPixelId: "",
  },
  courier: { steadfastEnabled: false },
  lowStockLimit: 5,
  tracking: { metaPixelEnabled: true, metaPixelId: "", capiEnabled: true, testEventCode: "", gtmEnabled: true, gtmId: "" },
};

/** ডিফল্ট মানের সাথে সংরক্ষিত মান মেলানো (নতুন ফিল্ড যোগ হলেও কিছু ভাঙবে না) */
export function mergeSettings(saved: unknown): SiteSettings {
  return deepMerge(DEFAULT_SETTINGS, saved) as SiteSettings;
}

function deepMerge(base: unknown, over: unknown): unknown {
  if (over === undefined || over === null) return base;
  if (Array.isArray(base)) return Array.isArray(over) ? over : base;
  if (typeof base === "object" && base !== null) {
    if (typeof over !== "object" || Array.isArray(over)) return base;
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const k of Object.keys(over as object)) {
      out[k] = k in out ? deepMerge(out[k], (over as Record<string, unknown>)[k]) : (over as Record<string, unknown>)[k];
    }
    return out;
  }
  return typeof over === typeof base ? over : base;
}
