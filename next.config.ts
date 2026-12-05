import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ứng dụng chạy chủ yếu trên trình duyệt (dữ liệu học lưu trên máy), nên không bật Cache Components.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
