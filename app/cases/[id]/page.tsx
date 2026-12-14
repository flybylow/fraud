import { Suspense } from "react";
import { redirect } from "next/navigation";
import { realCase, realCases } from "@/lib/cases";

export function generateStaticParams() {
  return realCases.map((item) => ({ id: item.id }));
}

export default function LegacyCasePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={null}>
      <LegacyRedirect params={params} />
    </Suspense>
  );
}

async function LegacyRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(realCase(id) ? `/case/${id}` : "/");
  return null;
}
