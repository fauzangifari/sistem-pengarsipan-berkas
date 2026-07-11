import { requirePageCapability } from "@/lib/authz";
import {
  getReportSummary,
  getArchivesByLocation,
  getMonthlyPelunasanStats,
  type ReportRange,
} from "@/lib/arsip/report-stats";
import { Card, CardContent } from "@/components/heroui-client";
import { Archive, MapPin, TrendingUp, CalendarRange } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ReportCharts } from "@/components/report-charts";
import ReportToolbar from "./report-toolbar";
import { formatTanggalPanjang } from "@/lib/format-date";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function parseDate(v: string | undefined): Date | undefined {
  if (!v) return undefined;
  const d = new Date(v);
  return isNaN(d.getTime()) ? undefined : d;
}

export default async function LaporanPage({ searchParams }: PageProps) {
  await requirePageCapability("arsip:read");
  const sp = await searchParams;

  const toStr = (val: string | string[] | undefined) =>
    Array.isArray(val) ? val[0] : (val ?? undefined);

  const dariStr = toStr(sp.dari);
  const sampaiStr = toStr(sp.sampai);
  const range: ReportRange = {
    dari: parseDate(dariStr),
    sampai: parseDate(sampaiStr),
  };

  const [summary, byLocation, monthly] = await Promise.all([
    getReportSummary(range),
    getArchivesByLocation(range),
    getMonthlyPelunasanStats(range),
  ]);

  const periodeLabel =
    range.dari || range.sampai
      ? `${range.dari ? formatTanggalPanjang(range.dari) : "Awal"} – ${
          range.sampai ? formatTanggalPanjang(range.sampai) : "Sekarang"
        }`
      : "Seluruh periode";

  const kpis: { title: string; value: string; icon: LucideIcon; color: string; bg: string }[] = [
    {
      title: "Total Arsip",
      value: summary.total.toLocaleString("id-ID"),
      icon: Archive,
      color: "text-primary-500",
      bg: "bg-primary-50",
    },
    {
      title: "Lokasi Unik",
      value: summary.lokasiUnikCount.toLocaleString("id-ID"),
      icon: MapPin,
      color: "text-accent-500",
      bg: "bg-accent-500/10",
    },
    {
      title: "Rata-rata / Bulan",
      value: summary.rataPerBulan.toLocaleString("id-ID"),
      icon: TrendingUp,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Rentang Bulan",
      value: `${summary.jumlahBulan}`,
      icon: CalendarRange,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900">
            Laporan &amp; Analitik
          </h1>
          <p className="text-neutral-500 text-sm mt-1">
            Rekap dan analisis arsip berkas pelunasan nasabah.
          </p>
        </div>
        {/* Judul cetak (hanya tampil saat print) */}
        <div className="hidden print:block text-right">
          <p className="font-bold text-neutral-900">PT Bank Rakyat Indonesia (BRI)</p>
          <p className="text-sm text-neutral-600">Laporan Arsip Pelunasan</p>
        </div>
      </section>

      <p className="text-sm text-neutral-500 -mt-2">
        Periode: <span className="font-medium text-neutral-700">{periodeLabel}</span>
      </p>

      <ReportToolbar dari={dariStr} sampai={sampaiStr} />

      {/* KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {kpis.map((kpi) => (
          <Card
            key={kpi.title}
            className="report-card border-none shadow-sm ring-1 ring-neutral-200/60 bg-white rounded-[24px]"
          >
            <CardContent className="p-5">
              <div className="flex flex-col gap-4">
                <div
                  className={`w-12 h-12 rounded-2xl ${kpi.bg} flex items-center justify-center border border-white shadow-sm shrink-0`}
                >
                  <kpi.icon className={kpi.color} size={24} strokeWidth={2.2} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-neutral-500 tracking-tight">
                    {kpi.title}
                  </p>
                  <h3 className="text-3xl font-black text-neutral-900 mt-0.5 tabular-nums">
                    {kpi.value}
                  </h3>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <ReportCharts byLocation={byLocation} monthly={monthly} />

      {/* Tabel rincian lokasi (rapi saat dicetak) */}
      <section className="report-card bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-200">
          <h2 className="text-base font-semibold text-neutral-900">Rincian per Lokasi (Top 10)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th className="text-left px-6 py-3 font-semibold text-neutral-600">Kode Lokasi</th>
                <th className="text-right px-6 py-3 font-semibold text-neutral-600">Jumlah Arsip</th>
              </tr>
            </thead>
            <tbody>
              {byLocation.length === 0 ? (
                <tr>
                  <td colSpan={2} className="py-12 text-center text-neutral-400">
                    Belum ada data untuk periode ini.
                  </td>
                </tr>
              ) : (
                byLocation.map((row) => (
                  <tr key={row.name} className="border-b border-neutral-100 last:border-none">
                    <td className="px-6 py-3">
                      <span className="inline-flex items-center px-2.5 h-6 bg-primary-50 text-primary-600 text-xs font-medium rounded">
                        {row.name}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right font-semibold text-neutral-900 tabular-nums">
                      {row.total.toLocaleString("id-ID")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
