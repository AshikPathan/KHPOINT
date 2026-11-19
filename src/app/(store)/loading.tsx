// ক্লিক করার সাথে সাথে হালকা প্লেসহোল্ডার দেখায়, তথ্য এলে আসল পেজ বসে যায়
export default function Loading() {
  return (
    <div className="container-x animate-pulse py-8" aria-busy="true" aria-label="লোড হচ্ছে">
      <div className="h-8 w-48 rounded-lg bg-gray-200" />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="rounded-xl bg-white p-2.5 shadow-card">
            <div className="aspect-square rounded-lg bg-gray-100" />
            <div className="mt-3 h-4 w-3/4 rounded bg-gray-100" />
            <div className="mt-2 h-4 w-1/3 rounded bg-gray-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
