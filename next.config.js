/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { formats: ["image/avif", "image/webp"], remotePatterns: [{ protocol: "https", hostname: "**" }] },
  async rewrites() {
    return [
      // Date result pages keep the required dashed URL
      // /lottery-sambad-result-04-12-2026 (no slash before the date).
      // A partial dynamic segment folder (lottery-sambad-result-[date])
      // does NOT match in Next.js 14 App Router, so the page lives at
      // /lottery-sambad-result/[date] and this rewrite maps the public
      // dashed URL onto it. The regex keeps /lottery-sambad-result-today
      // and /lottery-sambad-result-pdf on their own static routes.
      { source: "/lottery-sambad-result-:date(\\d{2}-\\d{2}-\\d{4})", destination: "/lottery-sambad-result/:date" }
    ];
  },
  async redirects() {
    return [
      { source: "/lottery-sambad-1pm-result", destination: "/lottery-sambad-1-pm-result", permanent: true },
      { source: "/lottery-sambad-6pm-result", destination: "/lottery-sambad-6-pm-result", permanent: true },
      { source: "/lottery-sambad-8pm-result", destination: "/lottery-sambad-8-pm-result", permanent: true },
      { source: "/lottery-sambad-result", destination: "/lottery-sambad-result-today", permanent: true },
      { source: "/old-result", destination: "/old-lottery-sambad-result", permanent: true },
      { source: "/chart", destination: "/lottery-sambad-chart", permanent: true },
      { source: "/results", destination: "/old-lottery-sambad-result", permanent: true }
    ];
  }
};
module.exports = nextConfig;
