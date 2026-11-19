export const prepareCoupon = (d: { code: string; expiresAt?: string | null }) => ({
  ...d,
  code: d.code.toUpperCase().replace(/\s+/g, ""),
  expiresAt: d.expiresAt ? new Date(d.expiresAt) : null,
});
