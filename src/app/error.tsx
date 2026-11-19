"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-serif text-4xl font-bold text-brand">KH POINT</p>
      <h1 className="mt-4 text-xl font-semibold">সাময়িক সমস্যা হচ্ছে</h1>
      <p className="mt-2 max-w-md text-sm text-gray-600">একটু পরে আবার চেষ্টা করুন। সমস্যা থাকলে সাইটের মালিক /api/health পেজ খুলে কারণ দেখতে পারবেন।</p>
      <button onClick={reset} className="btn-primary mt-6">আবার চেষ্টা করুন</button>
    </div>
  );
}
