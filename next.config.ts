import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      // 投票ページの短縮URL
      {
        source: "/vote/:id",
        destination: "/event/:id/vote",
      },

      // サイネージの短縮URL（任意）
      {
        source: "/signage/:id",
        destination: "/event/:id/signage",
      },
    ];
  },
};

export default nextConfig;
