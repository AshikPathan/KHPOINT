import { z } from "zod";
import { refreshStore } from "@/lib/cache";
import { body, fail, handler, ok } from "@/lib/api";
import { requireApiAdmin } from "@/lib/auth";
import { can, type Permission } from "@/lib/permissions";
import { getSettings, saveSettings } from "@/lib/settings";
import { DEFAULT_SETTINGS, type SiteSettings } from "@/lib/settings-types";
import { deleteImages, } from "@/lib/cloudinary";
import { removedImageIds } from "@/lib/crud";

const HOMEPAGE_KEYS = ["topBar", "menu", "heroBadge", "heroDefault", "heroTrust", "sections", "newsletter", "features"];

function permissionFor(key: string): Permission {
  if (key === "seo" || key === "tracking") return "seo";
  if (HOMEPAGE_KEYS.includes(key)) return "homepage";
  return "settings";
}

export const PATCH = handler(async (req: Request) => {
  const admin = await requireApiAdmin();
  const data = await body(req, z.record(z.string(), z.unknown()));
  const keys = Object.keys(data).filter((k) => k in DEFAULT_SETTINGS);
  if (keys.length === 0) return fail("কিছু পরিবর্তন করা হয়নি");
  for (const k of keys) if (!can(admin, permissionFor(k))) return fail("এই সেটিং বদলানোর অনুমতি আপনার নেই", 403);

  const before = await getSettings();
  const patch = Object.fromEntries(keys.map((k) => [k, data[k]])) as Partial<SiteSettings>;
  const saved = await saveSettings(patch);
  await deleteImages(
    removedImageIds([before.logo, before.footerLogo, before.favicon, before.seo.ogImage], [saved.logo, saved.footerLogo, saved.favicon, saved.seo.ogImage])
  );
  refreshStore();
  return ok(saved);
});
