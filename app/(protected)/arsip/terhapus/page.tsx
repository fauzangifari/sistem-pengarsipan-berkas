import { requirePageCapability } from "@/lib/authz";
import Link from "next/link";
import { listArsipTerhapus } from "@/lib/arsip/list-arsip-terhapus";
import { formatTanggalDMY } from "@/lib/format-date";
import RestoreButton from "./restore-button";
import { ArrowLeft, Trash2 } from "lucide-react";
import { getSystemSettings } from "@/lib/system-settings";
import { restoreManyArsipAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function ArsipTerhapusPage() {
  await requirePageCapability("arsip:read");

  const settings = await getSystemSettings();
  const arsipList = await listArsipTerhapus();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="h-10 w-10 flex items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-400 hover:text-neutral-900 hover:border-neutral-300 transition-all"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
              Arsip Terhapus
            </h1>
            <p className="text-sm text-neutral-500 mt-1">
              Daftar berkas lunas yang telah dihapus sementara
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-neutral-100 rounded-full border border-neutral-200">
          <Trash2 size={14} className="text-neutral-400" />
          <span className="text-xs font-semibold text-neutral-600 uppercase tracking-wider">
            {arsipList.length} Item
          </span>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
        {arsipList.length === 0 ? (
          <div className="py-24 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-neutral-50 mb-4">
              <Trash2 size={24} className="text-neutral-300" />
            </div>
            <p className="text-neutral-500 font-medium">Tidak ada arsip di tempat sampah.</p>
          </div>
        ) : (
          <form action={restoreManyArsipAction}>
            {settings.allowBulkRestore && (
              <div className="px-4 py-3 border-b border-neutral-200 bg-neutral-50 flex justify-end">
                <button
                  type="submit"
                  className="h-9 px-3 rounded-md border border-neutral-200 bg-white hover:bg-neutral-100 text-sm font-medium"
                >
                  Restore Terpilih
                </button>
              </div>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  {settings.allowBulkRestore && (
                    <th className="px-3 py-3 text-center text-xs font-semibold text-neutral-600 whitespace-nowrap">
                      Pilih
                    </th>
                  )}
                  <th className="px-6 py-3 text-left text-xs font-semibold text-neutral-600 whitespace-nowrap">
                    Nama Nasabah
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-neutral-600 whitespace-nowrap">
                    No. Rekening
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-neutral-600 whitespace-nowrap">
                    Tanggal Pelunasan
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-neutral-600 whitespace-nowrap">
                    Lokasi
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-neutral-600 whitespace-nowrap">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {arsipList.map((arsip) => (
                  <tr
                    key={arsip.id}
                    className="group border-b border-neutral-100 last:border-none hover:bg-primary-50 transition-colors"
                  >
                    {settings.allowBulkRestore && (
                      <td className="px-3 py-4 text-center">
                        <input
                          type="checkbox"
                          name="selectedIds"
                          value={arsip.id}
                          className="h-4 w-4 rounded border-neutral-300 text-primary-500 focus:ring-primary-500"
                        />
                      </td>
                    )}
                    <td className="px-6 py-4">
                      <span className="font-medium text-neutral-900">
                        {arsip.nama_nasabah}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="font-mono text-xs font-medium text-neutral-600 bg-neutral-100 px-2.5 py-1 rounded-md">
                        {arsip.no_rekening}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center text-neutral-500">
                      {formatTanggalDMY(arsip.tanggal_pelunasan)}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex items-center px-2.5 h-6 bg-primary-50 text-primary-600 text-[11px] font-semibold rounded">
                        {arsip.kode_lokasi_berkas}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <RestoreButton id={arsip.id} name={arsip.nama_nasabah} />
                    </td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
