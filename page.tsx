import { Suspense } from "react";
import { SpeakingSession } from "./SpeakingSession";

export default function Page() {
  return (
    <Suspense fallback={<p className="p-6 text-center text-muted">Đang mở buổi học…</p>}>
      <SpeakingSession />
    </Suspense>
  );
}
