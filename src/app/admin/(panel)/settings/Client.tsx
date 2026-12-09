"use client";
import { SettingsForm, type Section } from "@/components/admin/SettingsForm";

const sections: Section[] = [
  {
    title: "দোকানের তথ্য",
    fields: [
      { key: "siteName", label: "দোকানের নাম", required: true },
      { key: "tagline", label: "ছোট লাইন (লোগোর নিচে)" },
      { key: "logo", label: "লোগো", type: "image", aspect: "aspect-[3/1]", hint: "হেডার ও ইনভয়েসে দেখায়। না দিলে KH POINT-এর ডিফল্ট লোগো। স্বচ্ছ ব্যাকগ্রাউন্ডের PNG ভালো (প্রায় ৬০০×২০০)।" },
      { key: "footerLogo", label: "ফুটারের লোগো (ঐচ্ছিক)", type: "image", aspect: "aspect-[3/1]", hint: "না দিলে ওপরের লোগোটাই সাদা করে ফুটারে দেখানো হয়। আলাদা হালকা রঙের লোগো দিতে চাইলে এখানে দিন — যেমন আছে তেমন দেখাবে।" },
      { key: "footerText", label: "ফুটারের ছোট বিবরণ", type: "textarea", rows: 2 },
    ],
  },
  {
    title: "যোগাযোগ",
    fields: [
      { key: "phone", label: "ফোন নম্বর", hint: "পণ্যের পেজের \"কল করে অর্ডার\" বাটন এই নম্বরে কল করে" },
      { key: "email", label: "ইমেইল", type: "email" },
      { key: "address", label: "ঠিকানা", full: true },
    ],
  },
  {
    title: "সোশ্যাল মিডিয়া",
    description: "যেগুলো খালি থাকবে সেগুলো সাইটে দেখাবে না",
    fields: [
      { key: "social.facebook", label: "ফেসবুক পেজের লিংক" },
      { key: "social.instagram", label: "ইনস্টাগ্রাম লিংক" },
      { key: "social.youtube", label: "ইউটিউব লিংক" },
      { key: "social.tiktok", label: "টিকটক লিংক" },
      { key: "social.whatsapp", label: "হোয়াটসঅ্যাপ নম্বর", placeholder: "8801XXXXXXXXX", hint: "পণ্যের পেজের \"হোয়াটসঅ্যাপে অর্ডার\" বাটন এই নম্বরে পণ্যের নাম, দাম ও লিংকসহ মেসেজ খোলে। খালি থাকলে ফোন নম্বর ব্যবহার হয়।" },
    ],
  },
  {
    title: "ডেলিভারি চার্জ",
    fields: [
      { key: "delivery.insideLabel", label: "প্রথম এলাকার নাম" },
      { key: "delivery.insideDhaka", label: "চার্জ (৳)", type: "number" },
      { key: "delivery.outsideLabel", label: "দ্বিতীয় এলাকার নাম" },
      { key: "delivery.outsideDhaka", label: "চার্জ (৳)", type: "number" },
      { key: "delivery.freeShippingMin", label: "কত টাকার বেশি অর্ডারে ফ্রি ডেলিভারি (৳)", type: "number", hint: "০ দিলে ফ্রি ডেলিভারি বন্ধ" },
    ],
  },
  {
    title: "পেমেন্ট",
    description: "বিকাশ/নগদে গ্রাহক সেন্ড মানি করে ট্রানজেকশন আইডি দেবে, আপনি অর্ডার পেজ থেকে মিলিয়ে 'পেইড' করবেন।",
    fields: [
      { key: "payment.cod", label: "ক্যাশ অন ডেলিভারি চালু", type: "toggle", full: true },
      { key: "payment.bkash.enabled", label: "বিকাশ চালু", type: "toggle", full: true },
      { key: "payment.bkash.number", label: "বিকাশ নম্বর" },
      { key: "payment.bkash.type", label: "অ্যাকাউন্টের ধরন", type: "select", options: [{ value: "পার্সোনাল", label: "পার্সোনাল" }, { value: "এজেন্ট", label: "এজেন্ট" }, { value: "মার্চেন্ট", label: "মার্চেন্ট" }] },
      { key: "payment.nagad.enabled", label: "নগদ চালু", type: "toggle", full: true },
      { key: "payment.nagad.number", label: "নগদ নম্বর" },
      { key: "payment.nagad.type", label: "অ্যাকাউন্টের ধরন", type: "select", options: [{ value: "পার্সোনাল", label: "পার্সোনাল" }, { value: "এজেন্ট", label: "এজেন্ট" }, { value: "মার্চেন্ট", label: "মার্চেন্ট" }] },
    ],
  },
  {
    title: "স্টক",
    fields: [{ key: "lowStockLimit", label: "কত বা তার কম হলে 'স্টক কম' দেখাবে", type: "number" }],
  },
];

export function SettingsClient({ initial }: { initial: Record<string, unknown> }) {
  return <SettingsForm initial={initial} sections={sections} keys={["siteName", "tagline", "logo", "footerLogo", "footerText", "phone", "email", "address", "social", "delivery", "payment", "lowStockLimit"]} />;
}
