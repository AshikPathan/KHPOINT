"use client";
import { SettingsForm, type Section } from "@/components/admin/SettingsForm";
import { ICONS } from "@/lib/icons";

const iconOptions = Object.entries(ICONS).map(([value, { label }]) => ({ value, label }));

const sections: Section[] = [
  { title: "উপরের সবুজ পট্টি", description: "সাইটের একদম উপরে যে লেখাগুলো দেখায়", fields: [{ key: "topBar", label: "লেখাগুলো", type: "list" }] },
  {
    title: "মেনু",
    description: "হেডারের মেনুর লিংক",
    fields: [{ key: "menu", label: "মেনু আইটেম", type: "objects", newItem: { label: "", href: "/" }, sub: [{ key: "label", label: "নাম" }, { key: "href", label: "লিংক", placeholder: "/shop" }] }],
  },
  {
    title: "ডিফল্ট বড় ব্যানার",
    description: "কোনো ব্যানার যোগ না করলে এই লেখা দেখাবে",
    fields: [
      { key: "heroDefault.title", label: "শিরোনাম", full: true },
      { key: "heroDefault.subtitle", label: "ছোট বিবরণ", type: "textarea", rows: 2 },
      { key: "heroDefault.buttonText", label: "বাটনের লেখা" },
      { key: "heroDefault.link", label: "বাটনের লিংক" },
    ],
  },
  { title: "ব্যানারের নিচের তিনটা ছোট লেখা", fields: [{ key: "heroTrust", label: "লেখাগুলো", type: "list", placeholder: "যেমন প্রিমিয়াম মান" }] },
  {
    title: "ব্যানারের কোণার অফার ব্যাজ",
    fields: [
      { key: "heroBadge.enabled", label: "ব্যাজ দেখাও", type: "toggle", full: true },
      { key: "heroBadge.line1", label: "প্রথম লাইন", placeholder: "বিশেষ" },
      { key: "heroBadge.line2", label: "দ্বিতীয় লাইন (বড়)", placeholder: "অফার" },
      { key: "heroBadge.value", label: "ছাড় (বড় করে)", placeholder: "৪০%" },
      { key: "heroBadge.line3", label: "শেষ লাইন", placeholder: "পর্যন্ত ছাড়" },
    ],
  },
  {
    title: "অংশের শিরোনাম",
    fields: [
      { key: "sections.topPicksTitle", label: "বাছাই করা পণ্যের অংশ" },
      { key: "sections.testimonialsTitle", label: "গ্রাহকদের মতামতের অংশ" },
    ],
  },
  {
    title: "নিউজলেটার",
    fields: [
      { key: "newsletter.enabled", label: "নিউজলেটার অংশ দেখাও", type: "toggle", full: true },
      { key: "newsletter.title", label: "শিরোনাম" },
      { key: "newsletter.subtitle", label: "বিবরণ", type: "textarea", rows: 2 },
    ],
  },
  {
    title: "সুবিধার চারটা আইকন",
    description: "ফুটারের ঠিক উপরে দেখায়",
    fields: [
      {
        key: "features",
        label: "সুবিধা",
        type: "objects",
        newItem: { icon: "Truck", title: "", subtitle: "" },
        sub: [{ key: "icon", label: "আইকন", type: "select", options: iconOptions }, { key: "title", label: "শিরোনাম" }, { key: "subtitle", label: "ছোট লেখা", full: true }],
      },
    ],
  },
];

export function ContentClient({ initial }: { initial: Record<string, unknown> }) {
  return <SettingsForm initial={initial} sections={sections} keys={["topBar", "menu", "heroDefault", "heroTrust", "heroBadge", "sections", "newsletter", "features"]} />;
}
