import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center text-center">
      <p className="font-serif text-6xl font-bold text-brand">৪০৪</p>
      <h1 className="mt-3 text-xl font-semibold">পেজটি পাওয়া যায়নি</h1>
      <Link href="/" className="btn-primary mt-6">হোমপেজে ফিরে যান</Link>
    </div>
  );
}
