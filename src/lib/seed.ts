import "server-only";
import { Category } from "@/models/Category";
import { Page } from "@/models/Page";
import { Setting } from "@/models/Setting";
import { DEFAULT_SETTINGS } from "./settings-types";

export const DEMO_CATEGORIES = [
  { name: "ইলেকট্রনিক্স", slug: "electronics", icon: "Monitor", bgColor: "#E3EEF6" },
  { name: "ফ্যাশন", slug: "fashion", icon: "Shirt", bgColor: "#FBE7E1" },
  { name: "ঘর ও জীবনযাপন", slug: "home-living", icon: "House", bgColor: "#FBEBDD" },
  { name: "বিউটি", slug: "beauty", icon: "Sparkles", bgColor: "#FBE4EA" },
  { name: "খেলাধুলা", slug: "sports", icon: "Trophy", bgColor: "#E3EEF6" },
  { name: "খেলনা ও শিশু", slug: "toys-kids", icon: "ToyBrick", bgColor: "#FBE7E1" },
  { name: "বই", slug: "books", icon: "BookOpen", bgColor: "#F6E6EC" },
  { name: "পোষা প্রাণী", slug: "pet-supplies", icon: "PawPrint", bgColor: "#FBEBDD" },
];

const p = (t: string) => `${t}\n\nএই পেজের লেখা অ্যাডমিন প্যানেলের "পেজ" অংশ থেকে বদলানো যাবে।`;

const DEFAULT_PAGES = [
  { title: "আমাদের সম্পর্কে", slug: "about", content: p("KH POINT একটি বিশ্বস্ত অনলাইন শপ।") },
  { title: "যোগাযোগ", slug: "contact", content: p("যেকোনো প্রয়োজনে আমাদের সাথে যোগাযোগ করুন।") },
  { title: "রিটার্ন ও রিফান্ড নীতি", slug: "return-policy", content: p("পণ্য হাতে পাওয়ার ৭ দিনের মধ্যে রিটার্ন করা যাবে।") },
  { title: "ডেলিভারি তথ্য", slug: "shipping-info", content: p("ঢাকার ভেতরে ১-২ দিন এবং ঢাকার বাইরে ২-৫ দিনে ডেলিভারি দেওয়া হয়।") },
  { title: "সাধারণ প্রশ্নোত্তর", slug: "faq", content: p("এখানে সাধারণ প্রশ্নের উত্তর লিখুন।") },
  { title: "গোপনীয়তা নীতি", slug: "privacy-policy", content: p("আপনার তথ্যের গোপনীয়তা আমাদের কাছে গুরুত্বপূর্ণ।") },
  { title: "শর্তাবলি", slug: "terms", content: p("আমাদের সাইট ব্যবহারের শর্তাবলি।") },
];

/** প্রথম সেটআপে ডিফল্ট সেটিং, পেজ ও (চাইলে) নমুনা ক্যাটাগরি তৈরি */
export async function seedDefaults(demoCategories: boolean) {
  await Setting.updateOne({ key: "site" }, { $setOnInsert: { key: "site", data: DEFAULT_SETTINGS } }, { upsert: true });
  for (const pg of DEFAULT_PAGES) await Page.updateOne({ slug: pg.slug }, { $setOnInsert: pg }, { upsert: true });
  if (demoCategories && (await Category.countDocuments()) === 0) {
    await Category.insertMany(DEMO_CATEGORIES.map((c, i) => ({ ...c, order: i })));
  }
}
