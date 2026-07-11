import prisma from "@/lib/prisma";

export type ReportRange = {
  dari?: Date;
  sampai?: Date;
};

// Bangun klausa where atas tanggal_pelunasan (Date), `sampai` inklusif satu hari penuh.
function buildWhere(range: ReportRange) {
  const { dari, sampai } = range;
  const sampaiExclusive = sampai
    ? new Date(sampai.getFullYear(), sampai.getMonth(), sampai.getDate() + 1)
    : undefined;

  return {
    is_deleted: false,
    ...(dari || sampaiExclusive
      ? {
          tanggal_pelunasan: {
            ...(dari && { gte: dari }),
            ...(sampaiExclusive && { lt: sampaiExclusive }),
          },
        }
      : {}),
  };
}

function monthsBetween(start: Date, end: Date): number {
  return (
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth()) +
    1
  );
}

export async function getReportSummary(range: ReportRange) {
  const where = buildWhere(range);

  const [total, lokasiRows] = await Promise.all([
    prisma.arsipLunas.count({ where }),
    prisma.arsipLunas.findMany({
      where,
      select: { kode_lokasi_berkas: true },
      distinct: ["kode_lokasi_berkas"],
    }),
  ]);

  // Rata-rata per bulan: total dibagi jumlah bulan dalam periode (default 12 bulan bila tanpa rentang).
  const now = new Date();
  const start = range.dari ?? new Date(now.getFullYear(), now.getMonth() - 11, 1);
  const end = range.sampai ?? now;
  const jumlahBulan = Math.max(1, monthsBetween(start, end));
  const rataPerBulan = Math.round((total / jumlahBulan) * 10) / 10;

  return {
    total,
    lokasiUnikCount: lokasiRows.length,
    rataPerBulan,
    jumlahBulan,
  };
}

export async function getArchivesByLocation(range: ReportRange) {
  const grouped = await prisma.arsipLunas.groupBy({
    by: ["kode_lokasi_berkas"],
    where: buildWhere(range),
    _count: { _all: true },
    orderBy: { _count: { kode_lokasi_berkas: "desc" } },
    take: 10,
  });

  return grouped.map((g) => ({
    name: g.kode_lokasi_berkas,
    total: g._count._all,
  }));
}

export async function getMonthlyPelunasanStats(range: ReportRange) {
  const now = new Date();
  const start = range.dari
    ? new Date(range.dari.getFullYear(), range.dari.getMonth(), 1)
    : new Date(now.getFullYear(), now.getMonth() - 11, 1);
  const end = range.sampai ?? now;

  // Batasi jumlah bucket agar aman untuk rentang sangat lebar.
  const bucketCount = Math.min(36, Math.max(1, monthsBetween(start, end)));

  const rows = await prisma.arsipLunas.findMany({
    where: buildWhere({ dari: start, sampai: end }),
    select: { tanggal_pelunasan: true },
  });

  const counts = new Map<string, number>();
  for (const row of rows) {
    const d = row.tanggal_pelunasan;
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return Array.from({ length: bucketCount }).map((_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    return {
      name: `${d.toLocaleString("id-ID", { month: "short" })} ${d
        .getFullYear()
        .toString()
        .slice(2)}`,
      total: counts.get(key) ?? 0,
    };
  });
}
