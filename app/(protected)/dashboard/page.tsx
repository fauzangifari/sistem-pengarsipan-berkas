import { requirePageCapability } from "@/lib/authz";
import { getArsipStats, getMonthlyArchiveStats } from "@/lib/arsip/stats";
import { Card, CardContent } from "@/components/heroui-client";
import { Archive, MapPin, CalendarCheck, Trash2, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { DashboardChart } from "@/components/dashboard-chart";

export const dynamic = "force-dynamic";

type StatCard = {
  title: string;
  value: number;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  href?: string;
};

export default async function DashboardPage() {
  const session = await requirePageCapability("arsip:read");

  const [stats, monthlyData] = await Promise.all([
    getArsipStats(),
    getMonthlyArchiveStats(),
  ]);

  const statCards: StatCard[] = [
    {
      title: "Total Arsip Aktif",
      value: stats.totalAktif,
      icon: Archive,
      color: "text-primary-500",
      bgColor: "bg-primary-50",
      href: "/arsip",
    },
    {
      title: "Arsip Bulan Ini",
      value: stats.totalBulanIni,
      icon: CalendarCheck,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
    },
    {
      title: "Lokasi Unik",
      value: stats.lokasiUnikCount,
      icon: MapPin,
      color: "text-accent-500",
      bgColor: "bg-accent-500/10",
    },
    {
      title: "Arsip Terhapus",
      value: stats.totalTerhapus,
      icon: Trash2,
      color: "text-rose-600",
      bgColor: "bg-rose-50",
      href: "/arsip/terhapus",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900">Dashboard</h1>
          <p className="text-neutral-500 text-sm mt-1">Selamat datang kembali, <span className="font-semibold text-neutral-700">{session?.user?.name}</span></p>
        </div>
      </section>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((stat) => {
          const content = (
            <CardContent className="p-5">
              <div className="flex flex-col gap-4">
                <div className={`w-12 h-12 rounded-2xl ${stat.bgColor} flex items-center justify-center border border-white shadow-sm shrink-0`}>
                  <stat.icon className={`${stat.color}`} size={24} strokeWidth={2.2} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-neutral-500 tracking-tight">{stat.title}</p>
                  <h3 className="text-3xl font-black text-neutral-900 mt-0.5 tabular-nums">
                    {stat.value.toLocaleString('id-ID')}
                  </h3>
                </div>
              </div>
            </CardContent>
          );

          return (
            <Card
              key={stat.title}
              className={`group border-none shadow-sm ring-1 ring-neutral-200/60 bg-white rounded-[24px] transition-all duration-300 ${
                stat.href
                  ? stat.href === "/arsip/terhapus"
                    ? "hover:ring-rose-200 hover:shadow-xl hover:shadow-rose-500/10 cursor-pointer active:scale-95"
                    : "hover:ring-primary-200 hover:shadow-xl hover:shadow-primary-500/10 cursor-pointer active:scale-95"
                  : "hover:shadow-lg hover:shadow-neutral-200/50"
              }`}
            >
              {stat.href ? (
                <Link href={stat.href} className="block">
                  {content}
                </Link>
              ) : (
                content
              )}
            </Card>
          );
        })}
      </div>

      {/* Charts Section */}
      <section>
        <DashboardChart data={monthlyData} />
      </section>

      {/* CTA ke halaman Arsip */}
      <section className="rounded-2xl bg-white border border-neutral-200 ring-1 ring-neutral-100 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-neutral-900">Kelola Data Arsip</h2>
          <p className="text-sm text-neutral-500">
            Lihat, cari, tambah, edit, atau hapus seluruh arsip berkas pelunasan nasabah.
          </p>
        </div>
        <Link
          href="/arsip"
          className="inline-flex items-center justify-center gap-2 font-semibold text-sm bg-primary-500 text-white rounded-xl px-5 py-2.5 hover:bg-primary-600 transition-colors whitespace-nowrap shadow-sm shadow-primary-500/20 shrink-0"
        >
          Buka Halaman Arsip
          <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}
