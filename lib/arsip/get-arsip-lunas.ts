import prisma from "@/lib/prisma";
import type { SearchArsipQuery } from "@/lib/validations/arsip";

export async function listArsipLunas(query: Partial<SearchArsipQuery> = {}) {
  const { q, dari, sampai, page = 1, perPage = 10 } = query;

  const where = {
    is_deleted: false,
    ...(q && {
      OR: [
        { nama_nasabah: { contains: q, mode: "insensitive" as const } },
        { no_rekening: { contains: q } },
        { kode_lokasi_berkas: { contains: q, mode: "insensitive" as const } },
      ],
    }),
    ...(dari || sampai
      ? {
          tanggal_pelunasan: {
            ...(dari && { gte: dari }),
            ...(sampai && { lte: sampai }),
          },
        }
      : {}),
  };

  const [data, total] = await Promise.all([
    prisma.arsipLunas.findMany({
      where,
      select: {
        id: true,
        nama_nasabah: true,
        no_rekening: true,
        tanggal_pelunasan: true,
        kode_lokasi_berkas: true,
        keterangan: true,
      },
      orderBy: [{ tanggal_pelunasan: "desc" }, { created_at: "desc" }],
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.arsipLunas.count({ where }),
  ]);

  return { data, total, page, perPage };
}
