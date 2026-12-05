import { connection } from "next/server";
import { configuredProviders } from "@/lib/ai";

// Cho giao diện biết AI đã được kết nối chưa (không lộ API key)
export async function GET() {
  await connection(); // luôn kiểm tra lúc chạy, không lưu sẵn khi build
  const providers = configuredProviders().map((p) => p.label);
  return Response.json({
    aiReady: providers.length > 0,
    providers,
    accessCodeRequired: !!process.env.ACCESS_CODE?.trim(),
  });
}
