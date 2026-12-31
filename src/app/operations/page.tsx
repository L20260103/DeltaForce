import { Suspense } from "react";
import { OperationsAllPage } from "@/components/OperationsAllPage";
import { LoadingBlock } from "@/components/StatusViews";

export default function Page() {
  return (
    <Suspense fallback={<LoadingBlock label="正在打开全枪械方案…" />}>
      <OperationsAllPage />
    </Suspense>
  );
}
