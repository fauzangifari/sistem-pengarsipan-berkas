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
      className="flex items-center gap-1.5 px-3 h-8 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition disabled:opacity-50"
      title={`Pulihkan arsip ${name}`}
    >
      {isPending ? <Loader2 size={13} className="animate-spin" /> : <RotateCcw size={13} />}
      Pulihkan
    </button>
  );
}
