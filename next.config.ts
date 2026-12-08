import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const STORE_DOWNLOAD_TRACE_FILES = [
  "./private/store/downloads/**/*",
  "./private/store/downloads/Access Link.pdf",
  "./private/store/downloads/ALL-INDIA-COMPLETE-DATABASE-PACKAGE-BUNDLE-2026.pdf",
  "./private/store/downloads/USA-LEADS-PREMIUM-PACK-2026.pdf",
  "./private/store/downloads/INDIA-PREMIUM-HNI-DATABASE-2026.pdf",
  "./private/store/downloads/ALL-INDIA-CAR-OWNERS-DATABASE-2026.pdf",
];

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "unpilfered-jovan-wineless.ngrok-free.dev",
    "*.ngrok-free.dev",
    "*.ngrok-free.app",
  ],
  turbopack: {
    root: projectRoot,
  },
  // Ensure paid PDFs are bundled with store APIs and pages on Vercel.
  outputFileTracingIncludes: {
    "/api/store/download": STORE_DOWNLOAD_TRACE_FILES,
    "/api/store/cashfree/verify": STORE_DOWNLOAD_TRACE_FILES,
    "/api/store/cashfree/return": STORE_DOWNLOAD_TRACE_FILES,
    "/api/store/cashfree/webhook": STORE_DOWNLOAD_TRACE_FILES,
    "/api/store/razorpay/verify": STORE_DOWNLOAD_TRACE_FILES,
    "/api/store/razorpay/webhook": STORE_DOWNLOAD_TRACE_FILES,
    "/store/success": STORE_DOWNLOAD_TRACE_FILES,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [70, 75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/ntv0bhpy/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/embed/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors *",
          },
        ],
      },
      {
        source: "/demo",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
