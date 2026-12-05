import { Suspense } from "react";
import { SessionReportView } from "./SessionReportView";

export default function Page() {
  return (
    <Suspense fallback={<p className="p-6 text-center text-muted">Đang mở báo cáo…</p>}>
      <SessionReportView />
    </Suspense>
  );
}
