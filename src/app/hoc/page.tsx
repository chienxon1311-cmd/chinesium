import { Suspense } from "react";
import { LessonSession } from "./LessonSession";

export const metadata = { title: "Học bài – 中文小课堂" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <LessonSession />
    </Suspense>
  );
}
