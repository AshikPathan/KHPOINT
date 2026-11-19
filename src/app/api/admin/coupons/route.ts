import { Coupon } from "@/models/Coupon";
import { couponSchema } from "@/lib/schemas";
import { collectionRoutes } from "@/lib/crud";
import { prepareCoupon } from "./prepare";

export const { POST } = collectionRoutes({ model: Coupon, permission: "coupons", schema: couponSchema, prepare: prepareCoupon });
