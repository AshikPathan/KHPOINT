"use client";
import { SettingsForm, type Section } from "@/components/admin/SettingsForm";

const sections: Section[] = [
  {
    title: "পুরো সাইটের SEO",
    description: "Google-এ সাইটের নাম ও বিবরণ যেভাবে দেখাবে",
    fields: [
      { key: "seo.title", label: "সাইটের টাইটেল", full: true, hint: "৬০ অক্ষরের মধ্যে রাখা ভালো" },
      { key: "seo.description", label: "সাইটের বিবরণ (meta description)", type: "textarea", rows: 3, hint: "১৬০ অক্ষরের মধ্যে রাখা ভালো" },
      { key: "seo.keywords", label: "কীওয়ার্ড", full: true, hint: "কমা দিয়ে আলাদা করুন" },
    ],
  },
  {
    title: "শেয়ার ও আইকন",
    fields: [
      { key: "seo.ogImage", label: "ফেসবুকে শেয়ারের ছবি", type: "image", hint: "সাইজ: ১২০০×৬৩০ পিক্সেল" },
      { key: "favicon", label: "ফেভিকন (ব্রাউজারের ট্যাবের ছোট লোগো)", type: "image", aspect: "aspect-square max-w-[120px]", hint: "বর্গাকার ছবি, যেমন ৫১২×৫১২" },
    ],
  },
  {
    title: "Google ও ট্র্যাকিং",
    fields: [
      { key: "seo.googleVerification", label: "Google Search Console যাচাই কোড", full: true, hint: "Search Console → HTML tag থেকে শুধু content=\"...\" এর ভেতরের লেখাটুকু" },
      { key: "seo.gaId", label: "Google Analytics আইডি", placeholder: "G-XXXXXXXXXX" },
      { key: "seo.fbPixelId", label: "Facebook Pixel আইডি", placeholder: "শুধু সংখ্যা" },
    ],
  },
];

export function SeoClient({ initial, siteUrl }: { initial: Record<string, unknown>; siteUrl: string }) {
  return (
    <div className="space-y-5">
      <div className="card p-5 text-sm">
        <h2 className="font-semibold">নিজে থেকে যা তৈরি হয়</h2>
        <ul className="mt-2 list-inside list-disc space-y-1 text-gray-600">
          <li>Sitemap: <a className="text-brand hover:underline" href="/sitemap.xml" target="_blank">{siteUrl}/sitemap.xml</a> — Search Console-এ এই লিংকটি জমা দিন</li>
          <li>robots.txt: <a className="text-brand hover:underline" href="/robots.txt" target="_blank">{siteUrl}/robots.txt</a></li>
          <li>প্রতিটা পণ্যের দাম ও স্টকের তথ্য (structured data) Google-এর জন্য</li>
          <li>প্রতিটা পণ্য ও ক্যাটাগরির আলাদা SEO তাদের এডিট পেজ থেকে দেওয়া যায়</li>
        </ul>
      </div>
      <SettingsForm initial={initial} sections={sections} keys={["seo", "favicon"]} />
    </div>
  );
}
