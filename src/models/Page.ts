import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const PageSchema = new Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    content: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    seo: { title: String, description: String },
  },
  { timestamps: true }
);

export const Page: Model<InferSchemaType<typeof PageSchema>> = models.Page || model("Page", PageSchema);
