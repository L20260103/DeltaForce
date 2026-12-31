import { Suspense } from "react";
import { DetailPage } from "@/components/DetailPage";
import { LoadingBlock } from "@/components/StatusViews";

export default function Page() {
  return (
    <Suspense fallback={<LoadingBlock label="正在打开枪械详情…" />}>
      <DetailPage />
    </Suspense>
  );
}
