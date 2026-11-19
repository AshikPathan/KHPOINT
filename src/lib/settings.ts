import "server-only";
import { cache } from "react";
import { dbConnect } from "./db";
import { Setting } from "@/models/Setting";
import { mergeSettings, type SiteSettings } from "./settings-types";

export const getSettings = cache(async (): Promise<SiteSettings> => {
  await dbConnect();
  const doc = await Setting.findOne({ key: "site" }).lean();
  return mergeSettings(doc?.data);
});

export async function saveSettings(patch: Partial<SiteSettings>): Promise<SiteSettings> {
  await dbConnect();
  const doc = await Setting.findOne({ key: "site" }).lean();
  const merged = mergeSettings({ ...mergeSettings(doc?.data), ...patch });
  await Setting.updateOne({ key: "site" }, { $set: { data: merged } }, { upsert: true });
  return merged;
}
