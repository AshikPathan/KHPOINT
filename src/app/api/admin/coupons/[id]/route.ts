import { Coupon } from "@/models/Coupon";
import { couponSchema } from "@/lib/schemas";
import { itemRoutes } from "@/lib/crud";
import { prepareCoupon } from "../prepare";

export const { PATCH, DELETE } = itemRoutes({ model: Coupon, permission: "coupons", schema: couponSchema, prepare: prepareCoupon });
