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
  iconBg: string;
  cardBg: string;
  borderColor: string;
  titleColor: string;
  valueColor: string;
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
      iconBg: "bg-primary-500",
      cardBg: "bg-primary-50",
      borderColor: "border-primary-100",
      titleColor: "text-primary-700",
      valueColor: "text-primary-950",
    },
    {
      title: "Arsip Bulan Ini",
      value: stats.totalBulanIni,
      icon: CalendarCheck,
      iconBg: "bg-success",
      cardBg: "bg-success/5",
      borderColor: "border-success/20",
      titleColor: "text-success",
      valueColor: "text-neutral-900",
    },
    {
      title: "Lokasi Unik",
      value: stats.lokasiUnikCount,
      icon: MapPin,
      iconBg: "bg-accent-500",
      cardBg: "bg-accent-500/5",
      borderColor: "border-accent-500/20",
      titleColor: "text-accent-600",
      valueColor: "text-neutral-900",
    },
    {
      title: "Arsip Terhapus",
      value: stats.totalTerhapus,
      icon: Trash2,
      iconBg: "bg-danger",
      cardBg: "bg-danger/5",
      borderColor: "border-danger/20",
      titleColor: "text-danger",
      valueColor: "text-neutral-900",
      href: "/arsip/terhapus",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <section>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Dashboard</h1>
        <p className="text-neutral-400 text-sm mt-1">Halo, {session?.user?.name}</p>
      </section>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => {
          const content = (
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <p className={`text-sm font-medium ${stat.titleColor}`}>{stat.title}</p>
                <div className={`p-2.5 rounded-md ${stat.iconBg} shrink-0`}>
                  <stat.icon className="text-white" size={18} strokeWidth={2} />
                </div>
              </div>
              <h3 className={`text-3xl font-bold tracking-tight ${stat.valueColor}`}>
                {stat.value}
              </h3>
            </CardContent>
          );

          return (
            <Card
              key={i}
              className={`border ${stat.borderColor} ${stat.cardBg} rounded-xl shadow-sm transition-all duration-200 ${
                stat.href
                  ? "hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
                  : ""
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
