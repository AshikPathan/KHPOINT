import "server-only";
import { dbConnect } from "./db";
import { Setting } from "@/models/Setting";
import { getSettings } from "./settings";
import { cached, refreshStore } from "./cache";

/** Conversions API টোকেন — আলাদা ডকুমেন্টে, কখনো ব্রাউজারে পাঠানো হয় না */
// সার্ভারের ভেতরের ক্যাশে রাখা (প্রতি ইভেন্টে ডাটাবেসে যেতে হয় না); টোকেন বদলালে ক্যাশ মোছে
const loadToken = cached(
  async (): Promise<string> => {
    await dbConnect();
    const doc = await Setting.findOne({ key: "secrets" }).lean();
    return (doc?.data as { metaCapiToken?: string } | undefined)?.metaCapiToken ?? "";
  },
  "capi-token",
  ""
);

export async function getCapiToken(): Promise<string> {
  return (await loadToken()) || process.env.META_CAPI_TOKEN || "";
}

export async function setCapiToken(token: string | null) {
  await dbConnect();
  await Setting.updateOne({ key: "secrets" }, token ? { $set: { "data.metaCapiToken": token } } : { $unset: { "data.metaCapiToken": 1 } }, { upsert: true });
  refreshStore();
}

export const validPixelId = (id?: string) => Boolean(id && /^\d{6,20}$/.test(id.trim()));
export const validGtmId = (id?: string) => Boolean(id && /^GTM-[A-Z0-9]{4,12}$/i.test(id.trim()));

/** ব্রাউজারের জন্য প্রকাশ্য ট্র্যাকিং তথ্য */
export async function publicTracking() {
  const s = await getSettings();
  const t = s.tracking;
  const pixelId = (t.metaPixelId || s.seo.fbPixelId || "").trim();
  return {
    pixelId: t.metaPixelEnabled && validPixelId(pixelId) ? pixelId : "",
    gtmId: t.gtmEnabled && validGtmId(t.gtmId) ? t.gtmId.trim().toUpperCase() : "",
  };
}
