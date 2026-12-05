import { Suspense } from "react";
import { SentencePractice } from "./SentencePractice";

export default function Page() {
  return (
    <Suspense fallback={<p className="p-6 text-center text-muted">Đang tải…</p>}>
      <SentencePractice />
    </Suspense>
  );
}
