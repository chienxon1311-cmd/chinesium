import type { Metadata, Viewport } from "next";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/800.css";
import "@fontsource/noto-sans-sc/400.css";
import "@fontsource/noto-sans-sc/500.css";
import "@fontsource/noto-sans-sc/700.css";
import "./globals.css";
import { BottomNav } from "@/components/BottomNav";
import { TopBar } from "@/components/TopBar";

export const metadata: Metadata = {
  title: "中文小课堂 – Luyện nói tiếng Trung với AI",
  description: "Gia sư tiếng Trung AI cho người Việt mới bắt đầu: luyện nói, học từ vựng, đặt câu và ôn tập.",
  appleWebApp: { capable: true, title: "中文小课堂", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#d8383b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <TopBar />
        <main className="mx-auto w-full max-w-xl flex-1 px-4 pb-32 pt-3">{children}</main>
        <BottomNav />
      </body>
    </html>
  );
}
