"use client";

import { useTransition } from "react";
import { restoreArsipAction } from "./actions";
import { RotateCcw, Loader2 } from "lucide-react";

export default function RestoreButton({ id, name }: { id: string; name: string }) {
  const [isPending, startTransition] = useTransition();

  const handleRestore = () => {
    startTransition(async () => {
      await restoreArsipAction(id);
    });
  };

  return (
    <button
      onClick={handleRestore}
      disabled={isPending}
      className="inline-flex items-center gap-1.5 px-3 h-8 border border-success text-success hover:bg-success/5 rounded-md text-sm font-medium transition disabled:opacity-50"
      title={`Pulihkan arsip ${name}`}
    >
      {isPending ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />}
      Pulihkan
    </button>
  );
}
