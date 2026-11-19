"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="bn">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 16 }}>
        <div>
          <h1 style={{ color: "#133A2C" }}>KH POINT</h1>
          <p>সাময়িক সমস্যা হচ্ছে। একটু পরে আবার চেষ্টা করুন।</p>
          <p style={{ fontSize: 13, color: "#666" }}>সাইটের মালিক /api/health পেজ খুলে কারণ দেখতে পারবেন।</p>
          <button onClick={reset} style={{ marginTop: 12, padding: "10px 18px", background: "#133A2C", color: "#fff", border: 0, borderRadius: 8 }}>আবার চেষ্টা করুন</button>
        </div>
      </body>
    </html>
  );
}
