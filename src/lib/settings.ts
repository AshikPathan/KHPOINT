import "server-only";
import { cache } from "react";
import { dbConnect } from "./db";
import { Setting } from "@/models/Setting";
import { DEFAULT_SETTINGS, mergeSettings, type SiteSettings } from "./settings-types";
import { cached } from "./cache";

const loadSettings = cached(
  async (): Promise<SiteSettings> => {
    await dbConnect();
    const doc = await Setting.findOne({ key: "site" }).lean();
    return mergeSettings(doc?.data);
  },
  "settings",
  DEFAULT_SETTINGS
);

export const getSettings = cache(loadSettings);

export async function saveSettings(patch: Partial<SiteSettings>): Promise<SiteSettings> {
  await dbConnect();
  const doc = await Setting.findOne({ key: "site" }).lean();
  const merged = mergeSettings({ ...mergeSettings(doc?.data), ...patch });
  await Setting.updateOne({ key: "site" }, { $set: { data: merged } }, { upsert: true });
  return merged;
}
