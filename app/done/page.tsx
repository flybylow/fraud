import { Suspense } from "react";
import { DoneList } from "@/components/done-list";

export default function DonePage() {
  return (
    <Suspense fallback={null}>
      <DoneList />
    </Suspense>
  );
}
