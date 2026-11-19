import { Schema, model, models, type Model } from "mongoose";

// সব সাইট সেটিং একটা ডকুমেন্টে (key = "site") রাখা হয়
const SettingSchema = new Schema({ key: { type: String, unique: true }, data: Schema.Types.Mixed }, { timestamps: true });

export const Setting: Model<{ key: string; data: unknown }> = models.Setting || model("Setting", SettingSchema);
