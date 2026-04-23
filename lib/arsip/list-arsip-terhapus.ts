import prisma from "@/lib/prisma";

export async function listArsipTerhapus() {
  return prisma.arsipLunas.findMany({
    where: { is_deleted: true },
    select: {
      id: true,
      nama_nasabah: true,
      no_rekening: true,
      tanggal_pelunasan: true,
      kode_lokasi_berkas: true,
      keterangan: true,
    },
    orderBy: [{ updated_at: "desc" }],
  });
}
