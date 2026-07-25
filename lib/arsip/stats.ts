import prisma from "@/lib/prisma";

export async function getArsipStats() {
  const now = new Date();
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const firstOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const [totalAktif, totalBulanIni, totalTerhapus, lokasiRows] = await Promise.all([
    prisma.arsipLunas.count({ where: { is_deleted: false } }),
    prisma.arsipLunas.count({
      where: {
        is_deleted: false,
        tanggal_pelunasan: { gte: firstOfMonth, lt: firstOfNextMonth },
      },
    }),
    prisma.arsipLunas.count({ where: { is_deleted: true } }),
    prisma.arsipLunas.findMany({
      where: { is_deleted: false },
      select: { kode_lokasi_berkas: true },
      distinct: ["kode_lokasi_berkas"],
    }),
  ]);

  return {
    totalAktif,
    totalBulanIni,
    totalTerhapus,
    lokasiUnikCount: lokasiRows.length,
  };
}

export async function getMonthlyArchiveStats() {
  const now = new Date();
  // Ambil data 6 bulan terakhir (dari awal bulan ke-6 yang lalu)
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  // 1 query aggregate GROUP BY, jauh lebih efisien dari N query terpisah
  const rows = await prisma.$queryRaw<
    { year: number; month: number; count: bigint }[]
  >`
    SELECT
      EXTRACT(YEAR FROM created_at)::int  AS year,
      EXTRACT(MONTH FROM created_at)::int AS month,
      COUNT(*)::bigint                    AS count
    FROM arsip_lunas
    WHERE is_deleted = false
      AND created_at >= ${sixMonthsAgo}
    GROUP BY year, month
  `;

  // Buat lookup map dari hasil query
  const countMap = new Map<string, number>();
  for (const row of rows) {
    // EXTRACT(MONTH) PostgreSQL adalah 1-indexed
    countMap.set(`${row.year}-${row.month}`, Number(row.count));
  }

  // Bangun array 6 bulan (oldest → newest) dengan fallback 0
  return Array.from({ length: 6 }).map((_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
    return {
      name: `${d.toLocaleString("id-ID", { month: "short" })} ${d.getFullYear().toString().slice(2)}`,
      total: countMap.get(key) ?? 0,
    };
  });
}

