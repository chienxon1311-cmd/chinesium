import { Suspense } from "react";
import { TopicView } from "./TopicView";

export default function Page() {
  return (
    <Suspense fallback={<p className="p-6 text-center text-muted">Đang tải…</p>}>
      <TopicView />
    </Suspense>
  );
}
