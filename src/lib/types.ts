export type Img = { url?: string; publicId?: string; alt?: string };

export type CategoryT = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  image?: Img;
  bgColor?: string;
  order: number;
  isActive: boolean;
  showOnHome: boolean;
  seo?: { title?: string; description?: string };
};

export type ProductT = {
  _id: string;
  name: string;
  slug: string;
  headline?: string;
  shortDescription?: string;
  description?: string;
  benefits?: string[];
  specs?: { label: string; value: string }[];
  isDemo?: boolean;
  price: number;
  salePrice?: number | null;
  images: Img[];
  category?: string | { _id: string; name: string; slug: string } | null;
  sku?: string;
  stock: number;
  sizes: string[];
  colors: string[];
  isActive: boolean;
  isFeatured: boolean;
  soldCount: number;
  seo?: { title?: string; description?: string; keywords?: string };
  createdAt?: string;
};

export type BannerT = {
  _id: string;
  type: "hero" | "promo";
  tag?: string;
  title: string;
  subtitle?: string;
  buttonText?: string;
  link?: string;
  image?: Img;
  mobileImage?: Img;
  bgColor?: string;
  order: number;
  isActive: boolean;
};

export type TestimonialT = { _id: string; name: string; text: string; rating: number; avatar?: Img; order: number; isActive: boolean };

export type OrderItemT = { product?: string; name: string; slug?: string; image?: string; price: number; quantity: number; size?: string; color?: string };

export type OrderT = {
  _id: string;
  orderNumber: string;
  customer: { name: string; phone: string; email?: string; address: string; city?: string; note?: string };
  items: OrderItemT[];
  subtotal: number;
  deliveryZone: "inside" | "outside";
  deliveryCharge: number;
  discount: number;
  couponCode?: string;
  total: number;
  paymentMethod: "cod" | "bkash" | "nagad";
  paymentStatus: "unpaid" | "paid";
  paymentNumber?: string;
  transactionId?: string;
  status: string;
  statusHistory: { status: string; note?: string; at: string }[];
  courier?: { name?: string; trackingId?: string; consignmentId?: string; status?: string };
  adminNote?: string;
  createdAt: string;
};

export type CouponT = {
  _id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  minOrder: number;
  maxDiscount: number;
  usageLimit: number;
  usedCount: number;
  expiresAt?: string | null;
  isActive: boolean;
};

export type PageT = { _id: string; title: string; slug: string; content: string; isActive: boolean; seo?: { title?: string; description?: string } };
