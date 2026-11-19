// অ্যাডমিনে ক্লিক করার সাথে সাথে প্লেসহোল্ডার দেখায়
export default function Loading() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="লোড হচ্ছে">
      <div className="h-7 w-52 rounded-lg bg-gray-200" />
      <div className="mt-2 h-4 w-72 rounded bg-gray-200" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="card h-28 p-5">
            <div className="h-4 w-24 rounded bg-gray-100" />
            <div className="mt-4 h-7 w-20 rounded bg-gray-100" />
          </div>
        ))}
      </div>
      <div className="card mt-6 space-y-3 p-5">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-10 rounded-lg bg-gray-100" />
        ))}
      </div>
    </div>
  );
}
