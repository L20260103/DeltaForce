import { Suspense } from "react";
import { SearchPage } from "@/components/SearchPage";
import { LoadingBlock } from "@/components/StatusViews";

export default function Page() {
  return (
    <Suspense fallback={<LoadingBlock label="正在搜索…" />}>
      <SearchPage />
    </Suspense>
  );
}
