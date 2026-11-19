import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const SubscriberSchema = new Schema(
  { email: { type: String, required: true, unique: true, lowercase: true, trim: true } },
  { timestamps: true }
);

export const Subscriber: Model<InferSchemaType<typeof SubscriberSchema>> =
  models.Subscriber || model("Subscriber", SubscriberSchema);
