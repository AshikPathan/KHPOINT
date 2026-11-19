import { z } from "zod";

const str = (max = 500) => z.string().trim().max(max);
const optStr = (max = 500) => str(max).optional().default("");
export const imageSchema = z.object({ url: z.string().max(1000), publicId: z.string().max(300).optional() });
const optImage = imageSchema.partial().optional().nullable();
const num = z.coerce.number().min(0);

export const categorySchema = z.object({
  name: str(100).min(1, "ক্যাটাগরির নাম দিন"),
  slug: optStr(150),
  description: optStr(1000),
  icon: optStr(50),
  image: optImage,
  bgColor: optStr(20),
  order: z.coerce.number().default(0),
  isActive: z.boolean().default(true),
  showOnHome: z.boolean().default(true),
  seo: z.object({ title: optStr(200), description: optStr(500) }).optional(),
});

export const productSchema = z.object({
  name: str(200).min(1, "পণ্যের নাম দিন"),
  slug: optStr(220),
  headline: optStr(200),
  shortDescription: optStr(500),
  description: optStr(20000),
  benefits: z.array(str(300)).max(20).default([]),
  specs: z.array(z.object({ label: str(80), value: str(300) })).max(30).default([]),
  price: num.refine((v) => v > 0, "দাম দিন"),
  salePrice: num.optional().nullable(),
  images: z.array(imageSchema.extend({ alt: optStr(200) })).max(12).default([]),
  category: z.string().optional().nullable(),
  sku: optStr(100),
  stock: z.coerce.number().int().min(0).default(0),
  sizes: z.array(str(40)).max(30).default([]),
  colors: z.array(str(40)).max(30).default([]),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  seo: z.object({ title: optStr(200), description: optStr(500), keywords: optStr(300) }).optional(),
});

export const couponSchema = z.object({
  code: str(40).min(2, "কুপন কোড দিন"),
  type: z.enum(["percent", "fixed"]),
  value: num,
  minOrder: num.default(0),
  maxDiscount: num.default(0),
  usageLimit: z.coerce.number().int().min(0).default(0),
  expiresAt: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
});

export const bannerSchema = z.object({
  type: z.enum(["hero", "promo"]),
  tag: optStr(80),
  title: optStr(200),
  subtitle: optStr(400),
  buttonText: optStr(60),
  link: optStr(300),
  image: optImage,
  mobileImage: optImage,
  bgColor: optStr(20),
  order: z.coerce.number().default(0),
  isActive: z.boolean().default(true),
});

export const testimonialSchema = z.object({
  name: str(100).min(1, "নাম দিন"),
  text: str(1000).min(1, "মতামত লিখুন"),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  avatar: optImage,
  order: z.coerce.number().default(0),
  isActive: z.boolean().default(true),
});

export const pageSchema = z.object({
  title: str(200).min(1, "শিরোনাম দিন"),
  slug: optStr(150),
  content: optStr(50000),
  isActive: z.boolean().default(true),
  seo: z.object({ title: optStr(200), description: optStr(500) }).optional(),
});

export const passwordRule = z.string().min(8, "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে").max(100);
export const emailRule = z.string().trim().toLowerCase().email("সঠিক ইমেইল দিন");

export const staffSchema = z.object({
  name: str(100).min(1, "নাম দিন"),
  email: emailRule,
  password: passwordRule.optional().or(z.literal("")),
  role: z.enum(["admin", "staff"]).default("staff"),
  permissions: z.array(z.string()).default([]),
  isActive: z.boolean().default(true),
});

export const checkoutSchema = z.object({
  name: str(100).min(2, "আপনার নাম দিন"),
  phone: z
    .string()
    .trim()
    .transform((s) => s.replace(/[\s-]/g, "").replace(/^\+?88/, ""))
    .pipe(z.string().regex(/^01[3-9]\d{8}$/, "সঠিক মোবাইল নম্বর দিন (যেমন 01XXXXXXXXX)")),
  email: z.string().trim().email("সঠিক ইমেইল দিন").optional().or(z.literal("")),
  address: str(500).min(2, "বিভাগ/জেলা লিখুন"),
  city: str(100).min(2, "থানা/ নিজ শহর লিখুন"),
  note: optStr(500),
  deliveryZone: z.enum(["inside", "outside"]),
  paymentMethod: z.enum(["cod", "bkash", "nagad"]),
  paymentNumber: optStr(20),
  transactionId: optStr(50),
  couponCode: optStr(40),
  items: z
    .array(
      z.object({
        productId: z.string().regex(/^[a-f\d]{24}$/i),
        quantity: z.coerce.number().int().min(1).max(100),
        size: optStr(40),
        color: optStr(40),
      })
    )
    .min(1, "কার্ট খালি")
    .max(50),
});
