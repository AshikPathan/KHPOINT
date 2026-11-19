import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const BannerSchema = new Schema(
  {
    // hero = বড় স্লাইডার, promo = তিনটা ছোট প্রচার ব্যানার
    type: { type: String, enum: ["hero", "promo"], default: "hero", index: true },
    tag: String,
    title: { type: String, default: "" },
    subtitle: String,
    buttonText: String,
    link: { type: String, default: "/shop" },
    image: { url: String, publicId: String },
    mobileImage: { url: String, publicId: String },
    bgColor: { type: String, default: "#EFE9DD" },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

BannerSchema.index({ type: 1, isActive: 1, order: 1 });

export const Banner: Model<InferSchemaType<typeof BannerSchema>> = models.Banner || model("Banner", BannerSchema);
