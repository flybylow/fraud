import { Suspense } from "react";
import { notFound } from "next/navigation";
import { WorkingView } from "@/components/working-view";
import { fleet } from "@/lib/fleet";

export function generateStaticParams() {
  return fleet.filter((agent) => agent.state === "running").map((agent) => ({ id: agent.id }));
}

export default function WorkPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={null}>
      <WorkRoute params={params} />
    </Suspense>
  );
}

async function WorkRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const agent = fleet.find((item) => item.id === id && item.state === "running");
  if (!agent) notFound();
  return <WorkingView agent={agent} />;
}
