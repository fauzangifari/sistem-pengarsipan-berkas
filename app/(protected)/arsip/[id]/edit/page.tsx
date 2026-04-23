import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import ArsipForm from "@/components/arsip-form";
import { updateArsipAction } from "./actions";
import { getArsipById } from "@/lib/arsip/get-arsip-by-id";
import { ArrowLeft } from "lucide-react";

type PageProps = { params: Promise<{ id: string }> };

export default async function EditArsipPage({ params }: PageProps) {
  const session = await auth();
  if (!session) redirect("/login");

  const { id } = await params;
  const arsip = await getArsipById(id);
  if (!arsip) notFound();

  const boundAction = updateArsipAction.bind(null, id);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="h-9 w-9 flex items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition"
        >
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-xl font-black tracking-tight text-zinc-900 dark:text-zinc-100">
            Edit Arsip Lunas
          </h1>
          <p className="text-xs text-zinc-400 uppercase tracking-widest font-medium">
            {arsip.nama_nasabah}
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm">
        <ArsipForm
          action={boundAction}
          initialData={arsip}
          submitLabel="Perbarui Arsip"
        />
      </div>
    </div>
  );
}
