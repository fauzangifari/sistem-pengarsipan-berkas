import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { listArsipTerhapus } from "@/lib/arsip/list-arsip-terhapus";
import { formatTanggalDMY } from "@/lib/format-date";
import RestoreButton from "./restore-button";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ArsipTerhapusPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const arsipList = await listArsipTerhapus();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="h-9 w-9 flex items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition"
        >
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-xl font-black tracking-tight text-zinc-900 dark:text-zinc-100">
            Arsip Terhapus
          </h1>
          <p className="text-xs text-zinc-400 uppercase tracking-widest font-medium">
            {arsipList.length} berkas tersimpan di tempat sampah
          </p>
        </div>
      </div>

      {arsipList.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-16 text-center text-zinc-400 shadow-sm">
          <p className="font-bold">Tidak ada arsip yang dihapus.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-800">
                {["Nama Nasabah", "No. Rekening", "Tgl Pelunasan", "Lokasi", ""].map((h) => (
                  <th
                    key={h}
                    className="py-4 px-6 text-left text-[9px] font-black uppercase tracking-widest text-zinc-400 bg-zinc-50/50 dark:bg-zinc-800/30"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {arsipList.map((arsip) => (
                <tr
                  key={arsip.id}
                  className="border-b border-zinc-50 dark:border-zinc-900/50 last:border-none hover:bg-red-50/20 dark:hover:bg-red-900/5 transition-colors"
                >
                  <td className="py-4 px-6 font-semibold text-zinc-700 dark:text-zinc-300">
                    {arsip.nama_nasabah}
                  </td>
                  <td className="py-4 px-6 font-mono text-xs text-zinc-500">
                    {arsip.no_rekening}
                  </td>
                  <td className="py-4 px-6 text-zinc-500">
                    {formatTanggalDMY(arsip.tanggal_pelunasan)}
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-500">
                      {arsip.kode_lokasi_berkas}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <RestoreButton id={arsip.id} name={arsip.nama_nasabah} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
