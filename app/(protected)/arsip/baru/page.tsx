import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import ArsipForm from "@/components/arsip-form";
import { createArsipAction } from "./actions";
import { ArrowLeft } from "lucide-react";

export default async function TambahArsipPage() {
  const session = await auth();
  if (!session) redirect("/login");

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard"
          className="h-10 w-10 flex items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-400 hover:text-neutral-900 hover:border-neutral-300 transition-all"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
            Tambah Arsip
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Input data berkas lunas baru ke sistem
          </p>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-6 md:p-8 shadow-sm">
        <ArsipForm action={createArsipAction} submitLabel="Simpan Arsip" />
      </div>
    </div>
  );
}
