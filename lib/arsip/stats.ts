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
