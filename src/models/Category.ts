import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const CategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: String,
    icon: { type: String, default: "ShoppingBag" },
    image: { url: String, publicId: String },
    bgColor: { type: String, default: "#E8F0EA" },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    showOnHome: { type: Boolean, default: true },
    seo: { title: String, description: String },
  },
  { timestamps: true }
);

export const Category: Model<InferSchemaType<typeof CategorySchema>> =
  models.Category || model("Category", CategorySchema);
