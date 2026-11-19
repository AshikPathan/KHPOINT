import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const ImageSchema = new Schema({ url: { type: String, required: true }, publicId: String, alt: String }, { _id: false });

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    shortDescription: String,
    description: String,
    price: { type: Number, required: true, min: 0 },
    salePrice: { type: Number, min: 0 },
    images: { type: [ImageSchema], default: [] },
    category: { type: Schema.Types.ObjectId, ref: "Category" },
    sku: String,
    stock: { type: Number, default: 0, min: 0 },
    sizes: { type: [String], default: [] },
    colors: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    soldCount: { type: Number, default: 0 },
    seo: { title: String, description: String, keywords: String },
  },
  { timestamps: true }
);

ProductSchema.index({ name: "text", shortDescription: "text" });
ProductSchema.index({ category: 1, isActive: 1 });

export const Product: Model<InferSchemaType<typeof ProductSchema>> =
  models.Product || model("Product", ProductSchema);
