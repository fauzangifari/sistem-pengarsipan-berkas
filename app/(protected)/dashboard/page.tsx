import { auth } from "@/auth";
import { listArsipLunas } from "@/lib/arsip/get-arsip-lunas";
import { getArsipStats } from "@/lib/arsip/stats";
import { searchArsipQuerySchema } from "@/lib/validations/arsip";
import ArsipTable from "./arsip-table";
import { Card, CardContent } from "@/components/heroui-client";
import { Archive, MapPin, CalendarCheck, Trash2 } from "lucide-react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type StatCard = {
  title: string;
  value: number;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  href?: string;
};

export default async function DashboardPage({ searchParams }: PageProps) {
  const session = await auth();
  const sp = await searchParams;

  const toStr = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : (v ?? undefined);

  const query = searchArsipQuerySchema.parse({
    q: toStr(sp.q),
    dari: toStr(sp.dari),
    sampai: toStr(sp.sampai),
    page: toStr(sp.page),
    perPage: toStr(sp.perPage),
  });

  const [{ data: arsipList, total, page, perPage }, stats] = await Promise.all([
    listArsipLunas(query),
    getArsipStats(),
  ]);

  const statCards: StatCard[] = [
    {
      title: "Total Arsip Aktif",
      value: stats.totalAktif,
      icon: Archive,
      color: "text-primary-500",
      bgColor: "bg-primary-50",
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
                  ? "hover:ring-rose-200 hover:shadow-xl hover:shadow-rose-500/10 cursor-pointer active:scale-95"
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

      {/* Table Section */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-neutral-900">Arsip Lunas</h2>
        <ArsipTable
          arsipList={arsipList}
          total={total}
          page={page}
          perPage={perPage}
          query={query}
        />
      </section>
    </div>
  );
}
