import Link from "next/link";
import { AgentAvatar } from "@/components/agent-avatar";

export default function NotFound() {
  return (
    <div className="flex h-full items-center justify-center px-6">
      <div className="flex max-w-sm flex-col items-center text-center">
        <AgentAvatar name="Guide" guide size={64} />
        <h1 className="mt-4 font-serif text-3xl leading-tight tracking-tight text-stone-900">This page is not on the desk.</h1>
        <p className="mt-3 text-sm leading-5 text-stone-500">The cases are on the home page.</p>
        <Link href="/" className="mt-6 text-sm text-stone-900 underline decoration-stone-300 underline-offset-2">
          Back to the desk
        </Link>
      </div>
    </div>
  );
}
