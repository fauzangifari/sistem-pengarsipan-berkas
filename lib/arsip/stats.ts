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
  const months = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    return {
      name: d.toLocaleString('id-ID', { month: 'short' }),
      year: d.getFullYear(),
      month: d.getMonth(),
      start: d,
      end: new Date(now.getFullYear(), now.getMonth() - i + 1, 1),
    };
  }).reverse();

  const data = await Promise.all(
    months.map(async (m) => {
      const count = await prisma.arsipLunas.count({
        where: {
          is_deleted: false,
          created_at: {
            gte: m.start,
            lt: m.end,
          },
        },
      });
      return {
        name: `${m.name} ${m.year.toString().slice(2)}`,
        total: count,
      };
    })
  );

  return data;
}
