import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async headers() {
    return [
      {
        source: '/android/releases/:version/:file.apk',
        headers: [
          { key: 'Content-Type', value: 'application/vnd.android.package-archive' },
          { key: 'Content-Disposition', value: 'attachment' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
        ],
      },
      {
        source: '/android/updates/:channel.json',
        headers: [{ key: 'Cache-Control', value: 'no-store' }],
      },
    ]
  },
};

export default nextConfig;
