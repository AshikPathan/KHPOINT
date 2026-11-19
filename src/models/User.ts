import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin", "staff"], default: "staff" },
    permissions: { type: [String], default: [] },
    avatar: { url: String, publicId: String },
    isActive: { type: Boolean, default: true },
    // পাসওয়ার্ড বদলালে বাড়ানো হয়, ফলে আগের সব লগইন বাতিল হয়
    tokenVersion: { type: Number, default: 0 },
    pendingEmail: String,
    emailOtpHash: String,
    emailOtpExpires: Date,
    resetTokenHash: String,
    resetExpires: Date,
    lastLoginAt: Date,
  },
  { timestamps: true }
);

export type UserDoc = InferSchemaType<typeof UserSchema> & { _id: string };
export const User: Model<InferSchemaType<typeof UserSchema>> = models.User || model("User", UserSchema);
