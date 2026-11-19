// বাংলাদেশ সময় (UTC+6) অনুযায়ী তারিখের সীমা
const OFFSET = 6 * 3600 * 1000;
const DAY = 86400000;

/** বাংলাদেশ সময়ে আজকের তারিখ YYYY-MM-DD */
export function dhakaToday(): string {
  return new Date(Date.now() + OFFSET).toISOString().slice(0, 10);
}

export function shiftDay(ymd: string, days: number): string {
  return new Date(Date.parse(`${ymd}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);
}

/** YYYY-MM-DD (বাংলাদেশ সময়) দিনের শুরু */
export function dayStart(ymd: string): Date {
  return new Date(Date.parse(`${ymd}T00:00:00Z`) - OFFSET);
}

export const RANGE_LABELS: Record<string, string> = {
  today: "আজ",
  yesterday: "গতকাল",
  "7d": "শেষ ৭ দিন",
  "30d": "শেষ ৩০ দিন",
  month: "এই মাস",
  all: "সব সময়",
};

const isYmd = (s?: string) => Boolean(s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)));

/** নির্বাচিত সময়ের শুরু (gte) ও শেষ (lt), আর ফর্মের জন্য from/to তারিখ */
export function resolveRange(range?: string, from?: string, to?: string) {
  const today = dhakaToday();
  let f: string | null = today;
  let t: string | null = today;
  let key = range && RANGE_LABELS[range] ? range : "today";
  if (isYmd(from) || isYmd(to)) {
    key = "custom";
    f = isYmd(from) ? from! : isYmd(to) ? to! : today;
    t = isYmd(to) ? to! : f;
    if (f > t) [f, t] = [t, f];
  } else if (key === "yesterday") f = t = shiftDay(today, -1);
  else if (key === "7d") f = shiftDay(today, -6);
  else if (key === "30d") f = shiftDay(today, -29);
  else if (key === "month") f = `${today.slice(0, 8)}01`;
  else if (key === "all") f = t = null;

  return {
    key,
    from: f,
    to: t,
    gte: f ? dayStart(f) : null,
    lt: t ? dayStart(shiftDay(t, 1)) : null,
  };
}
