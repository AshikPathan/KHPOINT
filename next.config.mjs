/** @type {import('next').NextConfig} */
const longCache = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
const dayCache = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];

const nextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
  serverExternalPackages: ["mongoose"],
  // ছবি ও ফন্ট ব্রাউজারে জমা থাকে, তাই দ্বিতীয়বার আর ডাউনলোড হয় না
  async headers() {
    return [
      { source: "/demo/:path*", headers: longCache },
      { source: "/fonts/:path*", headers: longCache },
      { source: "/favicon.ico", headers: dayCache },
      { source: "/favicon.svg", headers: dayCache },
      { source: "/apple-touch-icon.png", headers: dayCache },
    ];
  },
};

export default nextConfig;
