"use client";
import { GA_EVENT, gaEcommerce, metaCustomData, type MetaEventName, type TrackPayload } from "./track-shared";

type W = Window & { fbq?: (...a: unknown[]) => void; dataLayer?: unknown[] };

function whenFbq(w: W, cb: (fbq: (...a: unknown[]) => void) => void, tries = 0) {
  if (w.fbq) {
    try {
      cb(w.fbq);
    } catch {}
    return;
  }
  // Pixel বসানো না থাকলে ৫ সেকেন্ড পর চেষ্টা থামে
  if (tries < 25) setTimeout(() => whenFbq(w, cb, tries + 1), 200);
}

const newId = () => (crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`);

/**
 * একটা ইভেন্ট পাঠানো: Meta Pixel (ব্রাউজার) + GTM dataLayer + Conversions API (সার্ভার)।
 * একই event_id যায় বলে Meta একটাকে দুবার গোনে না।
 */
export function track(name: MetaEventName, payload: TrackPayload = {}, opts: { eventId?: string; skipServer?: boolean } = {}) {
  if (typeof window === "undefined") return;
  const w = window as W;
  const eventId = opts.eventId ?? newId();
  // Pixel স্ক্রিপ্ট লোড হওয়া পর্যন্ত অপেক্ষা (প্রথম পেজভিউ যেন হারিয়ে না যায়)
  whenFbq(w, (fbq) => fbq("track", name, metaCustomData(payload) ?? {}, { eventID: eventId }));
  try {
    w.dataLayer = w.dataLayer || [];
    if (name !== "PageView") w.dataLayer.push({ ecommerce: null });
    w.dataLayer.push({
      event: GA_EVENT[name],
      meta_event_id: eventId,
      ...(name === "PageView" ? { page_path: location.pathname, page_location: location.href } : { ecommerce: gaEcommerce(payload) }),
    });
  } catch {}
  if (!opts.skipServer) {
    try {
      const body = JSON.stringify({ name, eventId, url: location.href, payload });
      if (!navigator.sendBeacon?.("/api/events", new Blob([body], { type: "application/json" }))) {
        fetch("/api/events", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
      }
    } catch {}
  }
}
