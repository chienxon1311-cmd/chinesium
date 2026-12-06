import { Suspense } from "react";
import { LiveCall } from "./LiveCall";

export default function Page() {
  return (
    <Suspense fallback={<p className="p-6 text-center text-muted">Đang mở cuộc gọi…</p>}>
      <LiveCall />
    </Suspense>
  );
}
