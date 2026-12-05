import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "中文小课堂 – Luyện nói tiếng Trung",
    short_name: "中文小课堂",
    description: "Gia sư tiếng Trung AI cho người Việt mới bắt đầu",
    start_url: "/",
    display: "standalone",
    background_color: "#faf6ee",
    theme_color: "#2f5d4f",
    lang: "vi",
    icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }],
  };
}
