import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CaseView } from "@/components/case-view";
import { realCase, realCases, settledCases, type RealCase } from "@/lib/cases";

export function generateStaticParams() {
  return [...realCases, ...settledCases].map((item) => ({ id: item.id }));
}

export default function CasePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={null}>
      <CaseRoute params={params} />
    </Suspense>
  );
}

async function CaseRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item: RealCase | undefined = realCase(id);
  if (!item) notFound();
  return <CaseView key={item.id} item={item} />;
}
