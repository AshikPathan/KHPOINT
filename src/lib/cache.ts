import "server-only";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";

/** দোকানের সব ক্যাশ করা তথ্যের ট্যাগ — অ্যাডমিন থেকে কিছু বদলালে এটা মুছে নতুন তথ্য আসে */
export const STORE_TAG = "store";

const isBuild = () => process.env.NEXT_PHASE === "phase-production-build";

/**
 * ডাটাবেসের ফলাফল ক্যাশে রাখা, যাতে প্রতিবার ডাটাবেসে যেতে না হয়।
 * বিল্ডের সময় ডাটাবেস না পেলে খালি তথ্য দিয়ে চলে (পরে নিজে থেকে আপডেট হয়)।
 */
export function cached<A extends unknown[], R>(fn: (...args: A) => Promise<R>, key: string, fallback: R, revalidate = 3600) {
  const c = unstable_cache(fn, [key], { tags: [STORE_TAG], revalidate });
  return async (...args: A): Promise<R> => {
    if (isBuild()) {
      try {
        return await fn(...args);
      } catch {
        return fallback;
      }
    }
    return c(...args);
  };
}

/** দোকানের পেজ ও ক্যাশ নতুন করা (পণ্য, ব্যানার, সেটিং ইত্যাদি বদলালে) */
export function refreshStore() {
  revalidateTag(STORE_TAG);
  revalidatePath("/", "layout");
}

/** শুধু ক্যাশ করা তথ্য নতুন করা (যেমন অর্ডারে স্টক বদলালে) — পেজগুলো পটভূমিতে নিজে থেকে আপডেট হয় */
export function refreshStoreData() {
  revalidateTag(STORE_TAG);
}
